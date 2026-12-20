import Cycles "mo:core/Cycles";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Result "mo:core/Result";
import Debug "mo:core/Debug";
import Types "../types";

module {
  // 13-node subnet: 317,500 cycles/GiB/s = 766.4B cycles/decimal-GB/30d; ingress = 2,000 cycles/byte.
  private let CYCLES_PER_GB_MONTH : Nat = 766_400_000_000;
  private let INGRESS_CYCLES_PER_GB : Nat = 2_000_000_000_000;
  private let CYCLES_PER_ICP : Nat = 1_000_000_000_000;
  private let MARGIN_PERCENT : Nat = 500;
  public let DEFAULT_SUBNET_BPS : Nat = 10_000;
  public let DEFAULT_FIRST_UPLOAD_BPS : Nat = 15_000;
  public let DEFAULT_MONTHLY_UPLOAD_BPS : Nat = 5_000;

  private let CRITICAL_THRESHOLD : Nat = 1_000_000_000_000;
  private let LOW_THRESHOLD : Nat = 10_000_000_000_000;
  private let HEALTHY_THRESHOLD : Nat = 50_000_000_000_000;

  // Reserved capacity tiers (GB). Tier 0 maps to Nano (20 MB, pegged to 0.15 XDR/mo).
  public let NANO_CAPACITY_BYTES : Nat = 20_000_000;
  public let NANO_CYCLES_MONTH : Nat = 150_000_000_000; // 0.15 XDR (~$0.20/mo)
  public let CAPACITY_GB_TIERS : [Nat] = [0, 1, 5, 10, 25, 50, 100, 250, 500];

  public func capacityBytesFromGB(gb: Nat) : ?Nat {
    capacityBytesFromGBWithTiers(gb, CAPACITY_GB_TIERS)
  };

  public func capacityBytesFromGBWithTiers(gb: Nat, tiers: [Nat]) : ?Nat {
    for (tier in tiers.vals()) {
      if (tier == gb) {
        if (gb == 0) return ?NANO_CAPACITY_BYTES;
        return ?(gb * 1_000_000_000);
      };
    };
    null
  };

  public func isPricingSustainable(
    marginPercent: Nat,
    subnetBps: Nat,
    firstUploadBps: Nat,
    monthlyUploadBps: Nat,
  ) : Bool {
    if (subnetBps < 10_000 or marginPercent > 1_000) return false;
    let revenue = CYCLES_PER_GB_MONTH * (100 + marginPercent) / 100;
    let firstMonthCost = CYCLES_PER_GB_MONTH + (INGRESS_CYCLES_PER_GB * firstUploadBps / 10_000);
    let ongoingCost = CYCLES_PER_GB_MONTH + (INGRESS_CYCLES_PER_GB * monthlyUploadBps / 10_000);
    revenue >= firstMonthCost and ongoingCost * 10 <= revenue * 6
  };

  public func calculatePrice(capacityBytes: Nat) : Nat {
    calculatePriceWithRate(capacityBytes, CYCLES_PER_ICP)
  };

  public func calculatePriceWithRate(capacityBytes: Nat, cyclesPerIcp: Nat) : Nat {
    calculatePriceWithParams(capacityBytes, cyclesPerIcp, MARGIN_PERCENT, NANO_CYCLES_MONTH)
  };

  public func calculatePriceWithParams(
    capacityBytes: Nat,
    cyclesPerIcp: Nat,
    marginPercent: Nat,
    nanoCyclesMonth: Nat,
  ) : Nat {
    calculatePriceWithConfig(capacityBytes, cyclesPerIcp, marginPercent, nanoCyclesMonth, DEFAULT_SUBNET_BPS)
  };

  public func calculatePriceWithConfig(
    capacityBytes: Nat,
    cyclesPerIcp: Nat,
    marginPercent: Nat,
    nanoCyclesMonth: Nat,
    subnetBps: Nat,
  ) : Nat {
    let rate = if (cyclesPerIcp == 0) CYCLES_PER_ICP else cyclesPerIcp;
    let subBps = if (subnetBps == 0) DEFAULT_SUBNET_BPS else subnetBps;
    let cyclesTarget = if (capacityBytes == NANO_CAPACITY_BYTES) {
      let baseNano = if (nanoCyclesMonth == 0) NANO_CYCLES_MONTH else nanoCyclesMonth;
      baseNano * subBps / 10_000
    } else {
      let capacityGB = capacityBytes / 1_000_000_000;
      capacityGB * CYCLES_PER_GB_MONTH * subBps / 10_000 * (100 + marginPercent) / 100
    };
    let priceE8s = cyclesTarget * 100_000_000 / rate;
    roundToCentICP(priceE8s)
  };

  // 10 months of price = 2 months free (~17% discount) for an annual subscription
  public func calculateYearlyPrice(capacityBytes: Nat) : Nat {
    calculatePrice(capacityBytes) * 10
  };

  public func calculateYearlyPriceWithRate(capacityBytes: Nat, cyclesPerIcp: Nat) : Nat {
    calculatePriceWithRate(capacityBytes, cyclesPerIcp) * 10
  };

  public func calculateYearlyPriceWithParams(
    capacityBytes: Nat,
    cyclesPerIcp: Nat,
    marginPercent: Nat,
    nanoCyclesMonth: Nat,
  ) : Nat {
    calculatePriceWithParams(capacityBytes, cyclesPerIcp, marginPercent, nanoCyclesMonth) * 10
  };

  public func calculateYearlyPriceWithConfig(
    capacityBytes: Nat,
    cyclesPerIcp: Nat,
    marginPercent: Nat,
    nanoCyclesMonth: Nat,
    subnetBps: Nat,
  ) : Nat {
    calculatePriceWithConfig(capacityBytes, cyclesPerIcp, marginPercent, nanoCyclesMonth, subnetBps) * 10
  };

  public func calculatePriceForPeriodWithConfig(
    capacityBytes: Nat,
    period: Types.BucketBillingPeriod,
    cyclesPerIcp: Nat,
    marginPercent: Nat,
    nanoCyclesMonth: Nat,
    subnetBps: Nat,
  ) : Nat {
    switch (period) {
      case (#Monthly) calculatePriceWithConfig(capacityBytes, cyclesPerIcp, marginPercent, nanoCyclesMonth, subnetBps);
      case (#Yearly) calculateYearlyPriceWithConfig(capacityBytes, cyclesPerIcp, marginPercent, nanoCyclesMonth, subnetBps);
    }
  };

  public func calculatePriceForPeriod(capacityBytes: Nat, period: Types.BucketBillingPeriod) : Nat {
    calculatePriceForPeriodWithRate(capacityBytes, period, CYCLES_PER_ICP)
  };

  public func calculatePriceForPeriodWithRate(
    capacityBytes: Nat,
    period: Types.BucketBillingPeriod,
    cyclesPerIcp: Nat,
  ) : Nat {
    calculatePriceForPeriodWithParams(capacityBytes, period, cyclesPerIcp, MARGIN_PERCENT, NANO_CYCLES_MONTH)
  };

  public func calculatePriceForPeriodWithParams(
    capacityBytes: Nat,
    period: Types.BucketBillingPeriod,
    cyclesPerIcp: Nat,
    marginPercent: Nat,
    nanoCyclesMonth: Nat,
  ) : Nat {
    switch (period) {
      case (#Monthly) calculatePriceWithParams(capacityBytes, cyclesPerIcp, marginPercent, nanoCyclesMonth);
      case (#Yearly) calculateYearlyPriceWithParams(capacityBytes, cyclesPerIcp, marginPercent, nanoCyclesMonth);
    }
  };

  private func roundToCentICP(e8s: Nat) : Nat {
    let centICP = 1_000_000;
    if (e8s <= centICP) return centICP;
    ((e8s + centICP - 1) / centICP) * centICP
  };

  public type CycleStatus = {
    balance: Nat;
    status: { #CRITICAL; #LOW; #HEALTHY; #COMFORTABLE };
    canAcceptNewBuckets: Bool;
    estimatedDaysRemaining: Nat;
    dailyBurn: Nat;
  };

  public func getCycleStatus(totalStorageBytes: Nat) : CycleStatus {
    let balance = Cycles.balance();

    let status = if (balance < CRITICAL_THRESHOLD) {
      #CRITICAL
    } else if (balance < LOW_THRESHOLD) {
      #LOW
    } else if (balance < HEALTHY_THRESHOLD) {
      #HEALTHY
    } else {
      #COMFORTABLE
    };

    let storageGB = totalStorageBytes / 1_000_000_000;
    let cyclesPerSecond = storageGB * 295_693;
    let dailyBurn = cyclesPerSecond * 86_400;

    let daysRemaining = if (dailyBurn > 0) {
      balance / dailyBurn
    } else {
      999
    };

    {
      balance;
      status;
      canAcceptNewBuckets = balance >= CRITICAL_THRESHOLD;
      estimatedDaysRemaining = daysRemaining;
      dailyBurn;
    }
  };

  public func checkBeforeOperation() : Result.Result<(), Text> {
    let balance = Cycles.balance();
    if (balance < CRITICAL_THRESHOLD) {
      #err("Service temporarily unavailable — canister cycles are critically low")
    } else if (balance < LOW_THRESHOLD) {
      Debug.print("WARNING: canister cycles below 10T");
      #ok()
    } else {
      #ok()
    }
  };

  public func formatCycles(cycles: Nat) : Text {
    if (cycles >= 1_000_000_000_000) {
      let t = cycles / 1_000_000_000_000;
      let remainder = (cycles % 1_000_000_000_000) / 100_000_000_000;
      Nat.toText(t) # "." # Nat.toText(remainder) # "T"
    } else if (cycles >= 1_000_000_000) {
      let b = cycles / 1_000_000_000;
      Nat.toText(b) # "B"
    } else {
      Nat.toText(cycles)
    }
  };
};
