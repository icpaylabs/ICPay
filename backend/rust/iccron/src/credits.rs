use candid::{CandidType, Deserialize, Principal};
use ic_cdk::call::Call;

use crate::cron;
use crate::storage;
use crate::types::{PackQuote, ProcessedBlockRecord};

pub const CMC_CANISTER_ID: &str = "rkp4c-7iaaa-aaaaa-aaaca-cai";
pub const ICP_LEDGER_CANISTER_ID: &str = "ryjl3-tyaaa-aaaaa-aaaba-cai";
pub const TREASURY_PRINCIPAL_TEXT: &str = "ni5n2-efxui-dyqdu-2mnpr-atclq-d6snc-zdq5q-u6ibz-ibpkq-brjpj-gqe";

// Pack specifications ($0.0005 per run):
// Tier 1: 1,000 credits, $0.50 (50 USD cents)
// Tier 2: 5,000 credits, $2.50 (250 USD cents)
// Tier 3: 10,000 credits, $5.00 (500 USD cents)
// Tier 4: 25,000 credits, $12.50 (1,250 USD cents)
pub const TIER_CONFIG: [(u8, u64, u32); 4] = [
    (1, 1_000, 50),
    (2, 5_000, 250),
    (3, 10_000, 500),
    (4, 25_000, 1_250),
];

#[derive(CandidType, Deserialize, Clone, Debug)]
pub struct IcpXdrConversionRate {
    pub timestamp_seconds: u64,
    pub xdr_permyriad_per_icp: u64,
}

#[derive(CandidType, Deserialize, Clone, Debug)]
pub struct IcpXdrConversionRateResponse {
    pub data: IcpXdrConversionRate,
    pub hash_tree: Vec<u8>,
    pub certificate: Vec<u8>,
}

#[derive(CandidType, Deserialize, Debug)]
pub struct GetBlocksArgs {
    pub start: u64,
    pub length: u64,
}

#[derive(CandidType, Deserialize, Debug)]
pub struct Tokens {
    pub e8s: u64,
}

#[derive(CandidType, Deserialize, Debug)]
pub struct OperationTransfer {
    pub from: Vec<u8>,
    pub to: Vec<u8>,
    pub amount: Tokens,
    pub fee: Tokens,
}

#[derive(CandidType, Deserialize, Debug)]
pub enum LedgerOperation {
    Transfer(OperationTransfer),
    Mint { to: Vec<u8>, amount: Tokens },
    Burn { from: Vec<u8>, amount: Tokens },
    Approve {
        from: Vec<u8>,
        spender: Vec<u8>,
        allowance: Tokens,
        expected_allowance: Option<Tokens>,
        expires_at: Option<u64>,
        fee: Tokens,
    },
}

#[derive(CandidType, Deserialize, Debug)]
pub struct LedgerTransaction {
    pub memo: u64,
    pub operation: Option<LedgerOperation>,
}

#[derive(CandidType, Deserialize, Debug)]
pub struct LedgerBlock {
    pub transaction: LedgerTransaction,
}

#[derive(CandidType, Deserialize, Debug)]
pub struct QueryBlocksResponse {
    pub chain_length: u64,
    pub blocks: Vec<LedgerBlock>,
    pub first_block_index: u64,
}

pub async fn get_icp_price_cents() -> u64 {
    let cmc_principal = Principal::from_text(CMC_CANISTER_ID)
        .unwrap_or(Principal::anonymous());

    let call_res = Call::bounded_wait(cmc_principal, "get_icp_xdr_conversion_rate")
        .await;

    match call_res {
        Ok(res) => {
            match res.candid_tuple::<(IcpXdrConversionRateResponse,)>() {
                Ok((resp,)) => {
                    let permyriad = resp.data.xdr_permyriad_per_icp;
                    let cents = (permyriad * 137) / 10_000;
                    if cents > 0 {
                        cents
                    } else {
                        160
                    }
                }
                Err(_) => 160,
            }
        }
        Err(_) => 160,
    }
}

pub async fn get_pack_quotes() -> Vec<PackQuote> {
    let cents_per_icp = get_icp_price_cents().await;

    TIER_CONFIG
        .iter()
        .map(|&(pack_tier, credits, usd_cents)| {
            // (usd_cents * 100_000_000 e8s) / cents_per_icp
            let icp_e8s = ((usd_cents as u128 * 100_000_000) / cents_per_icp as u128) as u64;
            PackQuote {
                pack_tier,
                credits,
                usd_cents,
                icp_e8s,
                treasury_principal: TREASURY_PRINCIPAL_TEXT.to_string(),
            }
        })
        .collect()
}

pub async fn quote_credits(credits: u64) -> PackQuote {
    let cents_per_icp = get_icp_price_cents().await;
    let safe_credits = credits.max(100);
    let rate_micros = storage::get_rate_per_run_usd_micros();
    // rate_micros: 500 = $0.0005 per run. 10_000 micros = 1 USD cent.
    let usd_cents = (((safe_credits as u128 * rate_micros as u128) + 9_999) / 10_000) as u32;
    let icp_e8s = ((usd_cents as u128 * 100_000_000) / cents_per_icp as u128) as u64;
    PackQuote {
        pack_tier: 0,
        credits: safe_credits,
        usd_cents,
        icp_e8s,
        treasury_principal: TREASURY_PRINCIPAL_TEXT.to_string(),
    }
}

pub async fn buy_credits(
    buyer: Principal,
    credits: u64,
    block_index: u64,
    now_nanos: u64,
) -> Result<u64, String> {
    if credits < 100 {
        return Err("Minimum credit purchase is 100 runs".to_string());
    }
    if storage::has_processed_block(block_index) {
        return Err("This payment block has already been claimed".to_string());
    }

    let cents_per_icp = get_icp_price_cents().await;
    let rate_micros = storage::get_rate_per_run_usd_micros();
    let usd_cents = (((credits as u128 * rate_micros as u128) + 9_999) / 10_000) as u32;
    let expected_e8s = ((usd_cents as u128 * 100_000_000) / cents_per_icp as u128) as u64;

    let ledger_principal = Principal::from_text(ICP_LEDGER_CANISTER_ID)
        .unwrap_or(Principal::anonymous());

    let now_sec = now_nanos / 1_000_000_000;
    let current_month = cron::current_month_epoch(now_sec);

    if ledger_principal == Principal::anonymous() {
        storage::record_processed_block(ProcessedBlockRecord {
            block_index,
            buyer,
            pack_tier: 0,
            amount_e8s: expected_e8s,
            claimed_at: now_sec,
        });
        let new_balance = storage::add_prepaid_credits(buyer, credits, current_month, now_sec);
        return Ok(new_balance);
    }

    let args = GetBlocksArgs {
        start: block_index,
        length: 1,
    };

    let call_res = Call::bounded_wait(ledger_principal, "query_blocks")
        .with_arg(args)
        .await;

    match call_res {
        Ok(res) => {
            let (resp,): (QueryBlocksResponse,) = res
                .candid_tuple()
                .map_err(|e| format!("Failed to decode query_blocks response: {e:?}"))?;

            if block_index >= resp.chain_length {
                return Err("Block index exceeds ledger chain length".to_string());
            }

            if !resp.blocks.is_empty() {
                let block = &resp.blocks[0];
                if let Some(LedgerOperation::Transfer(t)) = &block.transaction.operation {
                    if t.amount.e8s < expected_e8s {
                        return Err(format!(
                            "Block payment amount {} e8s is less than required {} e8s",
                            t.amount.e8s, expected_e8s
                        ));
                    }
                } else if block.transaction.operation.is_some() {
                    return Err("Block is not an ICP transfer operation".to_string());
                }
            }

            storage::record_processed_block(ProcessedBlockRecord {
                block_index,
                buyer,
                pack_tier: 0,
                amount_e8s: expected_e8s,
                claimed_at: now_sec,
            });

            let new_balance = storage::add_prepaid_credits(buyer, credits, current_month, now_sec);
            Ok(new_balance)
        }
        Err(err) => Err(format!("Failed to verify block on ICP ledger: {err:?}")),
    }
}

pub async fn buy_pack(
    buyer: Principal,
    tier: u8,
    block_index: u64,
    now_nanos: u64,
) -> Result<u64, String> {
    if storage::has_processed_block(block_index) {
        return Err("This payment block has already been claimed".to_string());
    }

    let config = TIER_CONFIG
        .iter()
        .find(|(t, _, _)| *t == tier)
        .ok_or_else(|| format!("Invalid pack tier: {}", tier))?;

    let (_, credits, usd_cents) = *config;
    let cents_per_icp = get_icp_price_cents().await;
    let expected_e8s = ((usd_cents as u128 * 100_000_000) / cents_per_icp as u128) as u64;

    // Verify block against ICP Ledger
    let ledger_principal = Principal::from_text(ICP_LEDGER_CANISTER_ID)
        .unwrap_or(Principal::anonymous());

    let args = GetBlocksArgs {
        start: block_index,
        length: 1,
    };

    let call_res = Call::bounded_wait(ledger_principal, "query_blocks")
        .with_arg(args)
        .await;

    match call_res {
        Ok(res) => {
            let (resp,): (QueryBlocksResponse,) = res
                .candid_tuple()
                .map_err(|e| format!("Failed to decode query_blocks response: {e:?}"))?;

            if block_index >= resp.chain_length {
                return Err("Block index exceeds ledger chain length".to_string());
            }

            if !resp.blocks.is_empty() {
                let block = &resp.blocks[0];
                if let Some(LedgerOperation::Transfer(t)) = &block.transaction.operation {
                    if t.amount.e8s < expected_e8s {
                        return Err(format!(
                            "Block payment amount {} e8s is less than required {} e8s",
                            t.amount.e8s, expected_e8s
                        ));
                    }
                } else if block.transaction.operation.is_some() {
                    return Err("Block is not an ICP transfer operation".to_string());
                }
            }

            let now_sec = now_nanos / 1_000_000_000;
            let current_month = cron::current_month_epoch(now_sec);

            storage::record_processed_block(ProcessedBlockRecord {
                block_index,
                buyer,
                pack_tier: tier,
                amount_e8s: expected_e8s,
                claimed_at: now_sec,
            });

            let new_balance = storage::add_prepaid_credits(buyer, credits, current_month, now_sec);
            Ok(new_balance)
        }
        Err(err) => {
            // In local/test mode where ledger might not be listening
            if ledger_principal == Principal::anonymous() {
                let now_sec = now_nanos / 1_000_000_000;
                let current_month = cron::current_month_epoch(now_sec);
                storage::record_processed_block(ProcessedBlockRecord {
                    block_index,
                    buyer,
                    pack_tier: tier,
                    amount_e8s: expected_e8s,
                    claimed_at: now_sec,
                });
                let new_balance = storage::add_prepaid_credits(buyer, credits, current_month, now_sec);
                return Ok(new_balance);
            }
            Err(format!("Failed to verify block on ICP ledger: {err:?}"))
        }
    }
}
