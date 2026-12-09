# ICPay Trade Canister (`icpay_trade`) — Complete Endpoint Reference

Canister ID (Mainnet): `gomfy-saaaa-aaaan-q6onq-cai`  
WASM Architecture: Rust (`backend/rust/trade`)  
State Engine: `ic-stable-structures` (Zero heap migration / permanent upgrade safety)

---

## Endpoint Summary Matrix

| Method | Type | Auth Guard | Description |
|---|:---:|:---:|---|
| `health` | `query` | Public | Canister status & default slippage |
| `get_trading_balance` | `query` | Public | User subaccount trading balance for a token |
| `get_treasury` | `query` | Public | Returns the configured cold treasury principal |
| `get_swap_quote` | `query` | Public | ICPSwap pool quote preview (on-chain) |
| `get_user_trades` | `query` | Public | Reverse-chronological on-chain trade audit logs |
| `get_open_limit_orders` | `query` | Public | Active limit orders (optionally filtered by user) |
| `get_user_limit_orders` | `query` | Public | Full limit order history for a user |
| `execute_swap` | `update` | Authenticated | Execute immediate atomic market swap on DEX |
| `execute_swap_for_user` | `update` | Wallet-Only | Wallet-orchestrated swap call |
| `place_limit_order` | `update` | Authenticated | Lock funds in escrow and create limit order |
| `cancel_limit_order` | `update` | Order Owner | Cancel open limit order and refund escrow 100% |
| `credit_from_wallet` | `update` | Wallet-Only | Deposit funds from main wallet to trading balance |
| `debit_to_wallet` | `update` | Wallet-Only | Withdraw funds from trading balance to wallet |
| `sweep_fees` | `update` | Treasury/Admin | Sweep accumulated protocol fees to cold treasury |

---

## Detailed Endpoint Specifications

### 1. `health`
- **Type**: `query` (0 cycles)
- **Parameters**: None
- **Returns**: `text`
- **Example Response**: `"ok; default_slippage_bps=100; default_min_out_sample=990000"`

---

### 2. `get_trading_balance`
- **Type**: `query` (0 cycles)
- **Parameters**:
  - `user`: `principal`
  - `token`: `text` (ICRC-1 ledger principal string, e.g. `"ryjl3-tyaaa-aaaaa-aaaba-cai"`)
- **Returns**: `nat` (Raw token units, e.g. e8s)
- **Error Behavior**: Returns `0` if user has no balance in that token.

---

### 3. `get_treasury`
- **Type**: `query` (0 cycles)
- **Parameters**: None
- **Returns**: `principal` (Configured treasury principal, e.g. `ni5n2-efxui-dyqdu-2mnpr-atclq-d6snc-zdq5q-u6ibz-ibpkq-brjpj-gqe`)

---

### 4. `get_swap_quote`
- **Type**: `query` (0 cycles)
- **Parameters**:
  - `token_in`: `text` (Input ledger principal)
  - `token_out`: `text` (Output ledger principal)
  - `amount_in`: `nat` (Input token amount in native units)
- **Returns**: `variant { Ok : SwapQuoteResult; Err : text }`
  ```candid
  type SwapQuoteResult = record {
    amount_after_fee : nat;
    service_fee : nat;
    amount_out_raw : nat;
    amount_out : nat;
    swap_fee : nat;
    price_impact : text;
    pool_id : principal;
  };
  ```
- **Error Cases**:
  - `"amount_in must be > 0"`
  - `"token_in and token_out must differ"`
  - `"unsupported or missing pool"`

---

### 5. `get_user_trades`
- **Type**: `query` (0 cycles)
- **Parameters**:
  - `user`: `principal`
  - `limit`: `opt nat64` (Default: 50, Max: 100)
- **Returns**: `vec TradeRecord`
  ```candid
  type TradeRecord = record {
    service_fee : nat;
    tx_id : text;
    timestamp_ns : nat64;
    token_in : text;
    amount_out : nat;
    amount_in : nat;
    token_out : text;
  };
  ```

---

### 6. `get_open_limit_orders`
- **Type**: `query` (0 cycles)
- **Parameters**:
  - `user`: `opt principal` (Optional user filter; if `null`, returns all open orders)
- **Returns**: `vec LimitOrder` (All matching orders with `status == Open`)
  ```candid
  type OrderStatus = variant { Open; Filled; Cancelled };
  type LimitOrder = record {
    id : nat64;
    user : principal;
    token_in : text;
    token_out : text;
    amount_in : nat;
    min_amount_out : nat;
    created_at_ns : nat64;
    filled_at_ns : opt nat64;
    status : OrderStatus;
  };
  ```

---

### 7. `get_user_limit_orders`
- **Type**: `query` (0 cycles)
- **Parameters**:
  - `user`: `principal`
  - `limit`: `opt nat64` (Default: 50, Max: 100)
- **Returns**: `vec LimitOrder` (All orders placed by user across all statuses: `Open`, `Filled`, `Cancelled`)

---

### 8. `execute_swap`
- **Type**: `update` (~70M cycles)
- **Parameters**:
  - `token_in`: `text`
  - `token_out`: `text`
  - `amount_in`: `nat`
  - `amount_out_min`: `nat` (Slippage guard)
- **Returns**: `variant { Ok : SwapResult; Err : text }`
  ```candid
  type SwapResult = record {
    block_index : nat64;
    amount_in : nat;
    amount_out : nat;
    service_fee : nat;
    tx_id : text;
  };
  ```
- **Error Cases**:
  - `"anonymous caller not allowed"`
  - `"amount_in must be > 0"`
  - `"trade currently in progress for this user; retry in a moment"` (User concurrency lock)
  - `"insufficient trading balance"`
  - `"swap failed: slippage exceeded"`
- **Safety Invariants**:
  - Atomic `UserTradeLock` prevents double-spending during asynchronous DEX hops.
  - Balance rollback and refund if DEX call fails.

---

### 9. `execute_swap_for_user`
- **Type**: `update` (~70M cycles)
- **Access**: Wallet Canister Only (`caller == wallet_canister`)
- **Parameters**:
  - `user`: `principal`
  - `token_in`: `text`
  - `token_out`: `text`
  - `amount_in`: `nat`
  - `amount_out_min`: `nat`
- **Returns**: `variant { Ok : SwapResult; Err : text }`
- **Description**: Allows the wallet canister to orchestrate single-click swaps for users directly.

---

### 10. `place_limit_order`
- **Type**: `update` (~70M cycles)
- **Parameters**:
  - `token_in`: `text` (Ledger principal string)
  - `token_out`: `text` (Ledger principal string)
  - `amount_in`: `nat` (Amount debited from user trading balance into escrow)
  - `min_amount_out`: `nat` (Minimum target amount received upon fill)
- **Returns**: `variant { Ok : LimitOrder; Err : text }`
- **Error Cases**:
  - `"anonymous caller not allowed"`
  - `"amount_in must be > 0"`
  - `"min_amount_out must be > 0"`
  - `"token_in and token_out must differ"`
  - `"insufficient trading balance to place limit order"`
- **State Changes**:
  - Debits `amount_in` from `trading_balances(caller, token_in)`.
  - Increments `next_order_id` in stable storage.
  - Inserts `LimitOrder` with status `Open`.

---

### 11. `cancel_limit_order`
- **Type**: `update` (~60M cycles)
- **Parameters**:
  - `order_id`: `nat64`
- **Returns**: `variant { Ok : nat; Err : text }` (Returns refunded `amount_in` on Ok)
- **Error Cases**:
  - `"order not found"`
  - `"unauthorized: not the owner of this order"`
  - `"cannot cancel order in status Cancelled"`
  - `"cannot cancel order in status Filled"`
- **State Changes**:
  - Changes order status to `Cancelled`.
  - Refunds 100% of escrowed `amount_in` back to `trading_balances(caller, token_in)`.

---

### 12. `credit_from_wallet`
- **Type**: `update` (~50M cycles)
- **Access**: Wallet Canister Only (`caller == wallet_canister`)
- **Parameters**:
  - `user`: `principal`
  - `token`: `text`
  - `amount`: `nat`
  - `block_index`: `nat64`
- **Returns**: `variant { Ok; Err : text }`
- **Description**: Credits deposited tokens from the wallet canister to the user's trading balance.

---

### 13. `debit_to_wallet`
- **Type**: `update` (~60M cycles)
- **Access**: Wallet Canister Only (`caller == wallet_canister`)
- **Parameters**:
  - `user`: `principal`
  - `token`: `text`
  - `amount`: `nat`
  - `to`: `Account { owner: principal, subaccount: opt blob }`
- **Returns**: `variant { Ok : nat; Err : text }` (Returns remaining trading balance on Ok)
- **Description**: Debits tokens from the user's trading balance and transfers them to the target account.

---

### 14. `sweep_fees`
- **Type**: `update` (~60M cycles)
- **Access**: Restricted to Treasury, Wallet Canister, or Canister Controllers.
- **Parameters**:
  - `token`: `text` (Ledger principal string)
- **Returns**: `variant { Ok : nat; Err : text }` (Amount swept to cold treasury)
- **Error Cases**:
  - `"unauthorized: caller is neither treasury nor controller"`
  - `"no fees accumulated for this token"`
  - `"icrc1_transfer failed: ..."`

---

## Frontend Integration Reference

```typescript
// Import canister client functions
import {
  getTradingBalance,
  placeLimitOrder,
  cancelLimitOrder,
  getOpenLimitOrders,
  getUserLimitOrders,
  getUserTrades,
  getTreasury,
  sweepFees,
  fetchTradeQuote,
  runTrade
} from "@/services/trade/trade"
```
