use candid::Principal;
use ic_cdk::{query, update};

pub mod storage;
pub mod types;

use types::{LinkCanisterArgs, LinkedCanister};

fn caller_or_trap() -> Principal {
    let caller = ic_cdk::api::msg_caller();
    if caller == Principal::anonymous() {
        ic_cdk::trap("Anonymous caller is not permitted");
    }
    caller
}

#[ic_cdk::inspect_message]
fn inspect_message() {
    if ic_cdk::api::msg_arg_data().len() > 16_384 {
        ic_cdk::trap("Payload exceeds 16 KiB limit");
    }
    if ic_cdk::api::msg_caller() == Principal::anonymous() {
        ic_cdk::trap("Anonymous callers are not allowed");
    }
    ic_cdk::api::accept_message();
}

fn validate_link_args(args: &LinkCanisterArgs) -> Result<(), String> {
    if args.canister_id == Principal::anonymous() {
        return Err("Cannot link anonymous canister".to_string());
    }
    if args.name.trim().len() > 64 {
        return Err("Canister name must be 64 characters or fewer".to_string());
    }
    if args.description.as_ref().map(|d| d.trim().len()).unwrap_or(0) > 256 {
        return Err("Canister description must be 256 characters or fewer".to_string());
    }
    Ok(())
}

#[query]
fn get_linked_canisters() -> Vec<LinkedCanister> {
    let caller = caller_or_trap();
    storage::list_for_owner(caller)
}

#[update]
fn link_canister(args: LinkCanisterArgs) -> Result<LinkedCanister, String> {
    let caller = caller_or_trap();
    validate_link_args(&args)?;
    let now = ic_cdk::api::time();
    storage::link(caller, args, now)
}

#[update]
fn unlink_canister(canister_id: Principal) -> Result<(), String> {
    let caller = caller_or_trap();
    storage::unlink(caller, canister_id)
}

#[update]
fn update_canister_name(canister_id: Principal, name: String) -> Result<(), String> {
    let caller = caller_or_trap();
    if name.trim().len() > 64 {
        return Err("Canister name must be 64 characters or fewer".to_string());
    }
    let now = ic_cdk::api::time();
    storage::update_name(caller, canister_id, name, now)
}

#[update]
fn batch_sync_canisters(entries: Vec<LinkCanisterArgs>) -> Result<Vec<LinkedCanister>, String> {
    let caller = caller_or_trap();
    if entries.len() > 50 {
        return Err("Batch sync cannot exceed 50 canisters".to_string());
    }
    let now = ic_cdk::api::time();
    for entry in entries {
        if validate_link_args(&entry).is_ok() {
            let _ = storage::link(caller, entry, now);
        }
    }
    Ok(storage::list_for_owner(caller))
}

ic_cdk::export_candid!();
