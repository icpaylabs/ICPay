use candid::{CandidType, Deserialize, Nat, Principal};
use ic_cdk::call::Call;
use icrc_ledger_types::icrc1::account::Account;
use icrc_ledger_types::icrc1::transfer::{TransferArg, TransferError};

use crate::storage;
use crate::types::PaymentRecord;

pub const DEFAULT_ICP_FEE_E8S: u64 = 10_000;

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
}

fn crc32_ieee(data: &[u8]) -> u32 {
    let mut crc: u32 = 0xFFFF_FFFF;
    for &byte in data {
        crc ^= byte as u32;
        for _ in 0..8 {
            let mask = (crc & 1).wrapping_neg();
            crc = (crc >> 1) ^ (0xEDB8_8320 & mask);
        }
    }
    !crc
}

fn canister_account_id() -> [u8; 32] {
    use sha2::{Digest, Sha224};
    let mut hasher = Sha224::new();
    hasher.update(b"\x0Aaccount-id");
    hasher.update(ic_cdk::api::canister_self().as_slice());
    hasher.update([0u8; 32]);
    let hash = hasher.finalize();
    let crc = crc32_ieee(&hash);
    let mut out = [0u8; 32];
    out[..4].copy_from_slice(&crc.to_be_bytes());
    out[4..].copy_from_slice(&hash);
    out
}

pub fn get_canister_account() -> Account {
    Account {
        owner: ic_cdk::api::canister_self(),
        subaccount: None,
    }
}

pub async fn get_treasury_balance() -> Result<u64, String> {
    let cfg = storage::get_config();
    let account = get_canister_account();

    let (balance,): (Nat,) = Call::bounded_wait(cfg.ledger_canister, "icrc1_balance_of")
        .with_arg(account)
        .await
        .map_err(|e| format!("icrc1_balance_of call failed: {e:?}"))?
        .candid_tuple()
        .map_err(|e| format!("icrc1_balance_of decode failed: {e:?}"))?;

    Ok(balance.0.try_into().unwrap_or(0))
}

pub async fn withdraw_to_account(to: Account, amount_e8s: u64) -> Result<u64, String> {
    if amount_e8s <= DEFAULT_ICP_FEE_E8S {
        return Err(format!(
            "Withdrawal amount must be greater than ledger fee ({} e8s)",
            DEFAULT_ICP_FEE_E8S
        ));
    }

    let cfg = storage::get_config();
    let net_amount = amount_e8s.saturating_sub(DEFAULT_ICP_FEE_E8S);

    let transfer_arg = TransferArg {
        from_subaccount: None,
        to,
        amount: Nat::from(net_amount),
        fee: Some(Nat::from(DEFAULT_ICP_FEE_E8S)),
        memo: None,
        created_at_time: Some(ic_cdk::api::time()),
    };

    let (result,): (Result<Nat, TransferError>,) = Call::bounded_wait(cfg.ledger_canister, "icrc1_transfer")
        .with_arg(transfer_arg)
        .await
        .map_err(|e| format!("icrc1_transfer call failed: {e:?}"))?
        .candid_tuple()
        .map_err(|e| format!("icrc1_transfer decode failed: {e:?}"))?;

    match result {
        Ok(block_index) => Ok(block_index.0.try_into().unwrap_or(0)),
        Err(TransferError::InsufficientFunds { balance }) => {
            Err(format!("insufficient treasury funds: balance {balance}"))
        }
        Err(TransferError::BadFee { expected_fee }) => {
            Err(format!("bad fee: expected {expected_fee}"))
        }
        Err(e) => Err(format!("transfer error: {e:?}")),
    }
}

pub async fn verify_and_record_payment(
    payer: Principal,
    course_id: &str,
    block_index: u64,
    expected_amount_e8s: u64,
    now_nanos: u64,
) -> Result<(), String> {
    if storage::has_payment(block_index) {
        return Err("This payment block has already been used for enrollment".to_string());
    }

    let cfg = storage::get_config();
    if cfg.ledger_canister == Principal::anonymous() {
        return Err("Ledger canister is not configured".to_string());
    }

    let args = GetBlocksArgs {
        start: block_index,
        length: 1,
    };

    let res = Call::bounded_wait(cfg.ledger_canister, "query_blocks")
        .with_arg(args)
        .await
        .map_err(|err| format!("Failed to verify payment on ledger: {err:?}"))?;

    let (resp,): (QueryBlocksResponse,) = res
        .candid_tuple()
        .map_err(|e| format!("Failed to decode query_blocks response: {e:?}"))?;

    if block_index >= resp.chain_length {
        return Err("Block index exceeds ledger chain length".to_string());
    }

    let block = resp
        .blocks
        .first()
        .ok_or_else(|| "Block not found in ledger response".to_string())?;

    let transfer = match &block.transaction.operation {
        Some(LedgerOperation::Transfer(t)) => t,
        _ => return Err("Block is not an ICP transfer operation".to_string()),
    };

    let expected_to = canister_account_id();
    if transfer.to.as_slice() != expected_to.as_slice() {
        return Err("Block transfer recipient does not match academy treasury".to_string());
    }

    if transfer.amount.e8s < expected_amount_e8s {
        return Err(format!(
            "Block payment amount {} e8s is less than required {} e8s",
            transfer.amount.e8s, expected_amount_e8s
        ));
    }

    storage::record_payment(PaymentRecord {
        block_index,
        payer,
        course_id: course_id.to_string(),
        amount_e8s: expected_amount_e8s,
        timestamp: now_nanos,
    });
    Ok(())
}
