import Text "mo:core/Text";
import Char "mo:core/Char";
import Blob "mo:core/Blob";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Nat32 "mo:core/Nat32";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Timer "mo:core/Timer";
import Cycles "mo:core/Cycles";
import Error "mo:core/Error";
import IC "mo:core/InternetComputer";
import Result "mo:core/Result";
import Types "./Types";
import HttpOutcall "./HttpOutcall";
import EmailTemplate "./EmailTemplate";

persistent actor class Notifier(initBackendPrincipal: Principal) {
  var backendPrincipal = initBackendPrincipal;
  var apiKey : Text = "";
  var fromEmail : Text = "ICPay Cloud <alerts@alert.icpay.app>";
  var totalEmailsSent : Nat = 0;
  var lastSweepAt : Int = 0;
  var timerActive : Bool = true;
  var activeTimerId : ?Nat = null;
  transient var isSweeping : Bool = false;
  let COOLDOWN_NANOS : Int = 20 * 3600 * 1_000_000_000;

  // Stable registry: bucketId -> NotificationSubscriber
  let subscribers = Map.empty<Text, Types.NotificationSubscriber>();
  let registerLimits = Map.empty<Principal, { var windowStart: Int; var count: Nat }>();
  var earlyAccessInbox : Text = "icbucket@icpay.app";
  let earlyAccessByEmail = Map.empty<Text, Int>();
  var earlyAccessWindowStart : Int = 0;
  var earlyAccessWindowCount : Nat = 0;
  let DAY_NANOS : Int = 24 * 3600 * 1_000_000_000;
  let MAX_EARLY_ACCESS_PER_DAY : Nat = 25;
  var iccronPrincipal : Principal = Principal.fromText("w2fxo-5qaaa-aaaan-q6zxq-cai");
  let queryReportCooldowns = Map.empty<Text, Int>();
  let REPORT_COOLDOWN_NANOS : Int = 55 * 60 * 1_000_000_000;
  let MIN_REPORT_CYCLES : Nat = 0;

  func isCleanAscii(t: Text, allowNewlines: Bool) : Bool {
    for (c in t.chars()) {
      let code = Char.toNat32(c);
      if (code == 10 or code == 13 or code == 9) {
        if (not allowNewlines) return false;
      } else if (code < 32 or code > 126) {
        return false;
      };
      if (c == '<' or c == '>') return false;
    };
    true
  };

  func hasForbiddenMarkup(t: Text) : Bool {
    let lower = Text.toLower(t);
    Text.contains(lower, #text("<")) or
    Text.contains(lower, #text(">")) or
    Text.contains(lower, #text("javascript:")) or
    Text.contains(lower, #text("data:")) or
    Text.contains(lower, #text("vbscript:")) or
    Text.contains(lower, #text("<svg")) or
    Text.contains(lower, #text("<script"))
  };

  func isValidEmailAddress(email: Text) : Bool {
    let len = email.size();
    if (len < 5 or len > 120) return false;
    var atCount : Nat = 0;
    var dotAfterAt = false;
    for (c in email.chars()) {
      let code = Char.toNat32(c);
      let ok =
        (code >= 97 and code <= 122) or
        (code >= 65 and code <= 90) or
        (code >= 48 and code <= 57) or
        c == '.' or c == '_' or c == '%' or c == '+' or c == '-' or c == '@';
      if (not ok) return false;
      if (c == '@') {
        atCount += 1;
      } else if (atCount == 1 and c == '.') {
        dotAfterAt := true;
      };
    };
    atCount == 1 and dotAfterAt
  };

  func isValidHttpsUrl(url: Text) : Bool {
    let len = url.size();
    if (len < 12 or len > 200) return false;
    if (not Text.startsWith(url, #text("https://"))) return false;
    if (not Text.contains(url, #text("."))) return false;
    for (c in url.chars()) {
      let code = Char.toNat32(c);
      if (code <= 32 or code > 126) return false;
      if (c == '<' or c == '>' or c == '\"' or c == '\'' or c == '`') return false;
    };
    not hasForbiddenMarkup(url)
  };

  func countWords(t: Text) : Nat {
    var count : Nat = 0;
    var inWord = false;
    for (c in t.chars()) {
      let ws = c == ' ' or c == '\n' or c == '\r' or c == '\t';
      if (ws) {
        inWord := false;
      } else if (not inWord) {
        count += 1;
        inWord := true;
      };
    };
    count
  };

  func getWalletBackend() : Types.WalletBackend {
    actor(Principal.toText(backendPrincipal))
  };

  // -------------------------------------------------------------------------
  // Access Control
  // -------------------------------------------------------------------------
  func isController(caller: Principal) : Bool {
    Principal.isController(caller)
  };

  func allowRegisterRate(caller: Principal, now: Int) : Bool {
    let windowNanos : Int = 60 * 1_000_000_000;
    switch (registerLimits.get(caller)) {
      case (null) {
        registerLimits.add(caller, { var windowStart = now; var count = 1 });
        true
      };
      case (?w) {
        if (now - w.windowStart >= windowNanos) {
          w.windowStart := now;
          w.count := 1;
          true
        } else if (w.count < 5) {
          w.count += 1;
          true
        } else {
          false
        }
      };
    }
  };

  func isValidBucketId(id: Text) : Bool {
    let len = id.size();
    if (len < 1 or len > 80) return false;
    for (c in id.chars()) {
      let code = Char.toNat32(c);
      let ok =
        (code >= 97 and code <= 122) or
        (code >= 65 and code <= 90) or
        (code >= 48 and code <= 57) or
        c == '-' or c == '_';
      if (not ok) return false;
    };
    true
  };

  // -------------------------------------------------------------------------
  // Public Subscriber APIs
  // -------------------------------------------------------------------------
  public shared(msg) func registerEmail(rawBucketId: Text, rawEmail: Text) : async { #ok: (); #err: Text } {
    let caller = msg.caller;
    if (Principal.isAnonymous(caller)) {
      return #err("Anonymous caller not allowed");
    };
    if (rawBucketId.size() > 100 or rawEmail.size() > 160) {
      return #err("Input exceeds maximum allowed length");
    };
    let bucketId = Text.trim(rawBucketId, #char ' ');
    let email = Text.toLower(Text.trim(rawEmail, #char ' '));
    if (not isValidBucketId(bucketId)) {
      return #err("Invalid bucket ID");
    };
    if (not isValidEmailAddress(email)) {
      return #err("Invalid email address format");
    };
    if (not allowRegisterRate(caller, Time.now())) {
      return #err("Rate limit exceeded. Retry in 60s.");
    };

    switch (subscribers.get(bucketId)) {
      case (?existing) {
        if (existing.owner != caller and not isController(caller)) {
          return #err("Unauthorized: bucket already registered by another owner");
        };
      };
      case (null) ();
    };

    let statsRes = try {
      await getWalletBackend().getBucketStats(bucketId)
    } catch (_) {
      return #err("Unable to verify bucket")
    };
    let stats = switch (statsRes) {
      case (#ok(s)) { s };
      case (#err(e)) { return #err(e) };
    };

    let sub : Types.NotificationSubscriber = {
      bucketId = bucketId;
      owner = caller;
      email = email;
      createdAt = Time.now();
      var lastNotifiedAt = 0;
      var lastNotifiedStage = "none";
    };
    subscribers.add(bucketId, sub);

    if (not Text.equal(apiKey, "")) {
      try {
        let capLabel = if (stats.capacity <= 20_000_000) {
          "20 MB (Nano)"
        } else if (stats.capacity > 1000) {
          Nat.toText(stats.capacity / (1024 * 1024 * 1024)) # " GB"
        } else {
          Nat.toText(stats.capacity) # " GB"
        };
        let subject = "Your ICPay Cloud bucket '" # stats.name # "' is ready";
        let html = EmailTemplate.renderBucketCreated(stats.name, bucketId, capLabel);
        let text = EmailTemplate.renderBucketCreatedText(stats.name, bucketId, capLabel);
        let idempotencyKey = "created-" # bucketId;

        ignore await HttpOutcall.sendResendEmail(
          apiKey,
          fromEmail,
          email,
          subject,
          html,
          text,
          idempotencyKey,
          ?(transform)
        );
      } catch (_) {
        ();
      };
    };

    #ok(())
  };

  public shared(msg) func unregisterEmail(bucketId: Text) : async { #ok: (); #err: Text } {
    let caller = msg.caller;
    if (Principal.isAnonymous(caller)) {
      return #err("Anonymous caller not allowed");
    };

    switch (subscribers.get(bucketId)) {
      case (null) #err("Subscription not found");
      case (?sub) {
        if (sub.owner != caller and not isController(caller)) {
          return #err("Unauthorized: caller is not bucket owner");
        };
        subscribers.remove(bucketId);
        #ok(())
      };
    };
  };

  public shared query(msg) func getEmail(bucketId: Text) : async ?Text {
    let caller = msg.caller;
    switch (subscribers.get(bucketId)) {
      case (null) null;
      case (?sub) {
        if (sub.owner == caller or isController(caller)) {
          ?sub.email
        } else {
          null
        }
      };
    };
  };

  // -------------------------------------------------------------------------
  // Autonomous 24-Hour Timer Sweep
  // -------------------------------------------------------------------------
  func runDailySweep() : async Nat {
    if (isSweeping) return 0;
    isSweeping := true;
    try {
      lastSweepAt := Time.now();
      var sentThisRun = 0;
      let now = Time.now();

      let entries = subscribers.entries();
      for ((_bId, sub) in entries) {
        try {
          let statsRes = await getWalletBackend().getBucketStats(sub.bucketId);
          switch (statsRes) {
            case (#err(_)) (); // Bucket not found or query error, skip
            case (#ok(stats)) {
              let daysLeft = stats.daysRemaining;
              let isCooledDown = (now - sub.lastNotifiedAt) >= COOLDOWN_NANOS;

              // Scenario 1: Expiring Soon Warning (<= 3 days left and Active)
              if (stats.status == #ACTIVE and daysLeft <= 3 and sub.lastNotifiedStage != "soon" and isCooledDown) {
                let subject = "Storage lease renewal notice: " # stats.name # " (" # Nat.toText(daysLeft) # " day(s) remaining)";
                let html = EmailTemplate.renderExpirySoon(stats.name, stats.id, daysLeft);
                let text = EmailTemplate.renderExpirySoonText(stats.name, stats.id, daysLeft);
                let idempotencyKey = "expiry-" # sub.bucketId # "-" # Nat.toText(daysLeft);

                let sendRes = await HttpOutcall.sendResendEmail(
                  apiKey,
                  fromEmail,
                  sub.email,
                  subject,
                  html,
                  text,
                  idempotencyKey,
                  ?(transform)
                );

                switch (sendRes) {
                  case (#ok(_)) {
                    sub.lastNotifiedStage := "soon";
                    sub.lastNotifiedAt := Time.now();
                    totalEmailsSent := totalEmailsSent + 1;
                    sentThisRun := sentThisRun + 1;
                  };
                  case (#err(_)) ();
                };
              }
              // Scenario 2: Plan Expired — Grace Period Warning (Day 1-7)
              else if (stats.status == #EXPIRED and sub.lastNotifiedStage != "grace" and isCooledDown) {
                let subject = "Storage lease expired: " # stats.name # " (grace period)";
                let html = EmailTemplate.renderGracePeriod(stats.name, stats.id);
                let text = EmailTemplate.renderGracePeriodText(stats.name, stats.id);
                let idempotencyKey = "grace-" # sub.bucketId;

                let sendRes = await HttpOutcall.sendResendEmail(
                  apiKey,
                  fromEmail,
                  sub.email,
                  subject,
                  html,
                  text,
                  idempotencyKey,
                  ?(transform)
                );

                switch (sendRes) {
                  case (#ok(_)) {
                    sub.lastNotifiedStage := "grace";
                    sub.lastNotifiedAt := Time.now();
                    totalEmailsSent := totalEmailsSent + 1;
                    sentThisRun := sentThisRun + 1;
                  };
                  case (#err(_)) ();
                };
              }
              // Reset notification stage once bucket has been renewed
              else if (stats.status == #ACTIVE and daysLeft > 7 and sub.lastNotifiedStage != "none") {
                sub.lastNotifiedStage := "none";
              };
            };
          };
        } catch (_) {
          // Individual bucket network failure does not crash the sweep
          ();
        };
      };

      sentThisRun
    } finally {
      isSweeping := false;
    }
  };

  // Normalizes headers and empties response body to guarantee deterministic subnet consensus.
  public query func transform(args: { response: Types.CanisterHttpResponse; context: Blob }) : async Types.CanisterHttpResponse {
    {
      status = args.response.status;
      headers = [];
      body = Blob.fromArray([]);
    }
  };

  // -------------------------------------------------------------------------
  // Admin & Operational Controls
  // -------------------------------------------------------------------------
  public shared func submitEarlyAccess(
    rawName: Text,
    rawEmail: Text,
    rawProjectUrl: Text,
    rawUseCase: Text,
  ) : async { #ok: (); #err: Text } {
    if (Text.equal(apiKey, "")) {
      return #err("Email service is temporarily unavailable");
    };
    if (rawName.size() > 160 or rawEmail.size() > 160 or rawProjectUrl.size() > 300 or rawUseCase.size() > 3000) {
      return #err("Input exceeds maximum allowed length");
    };

    let name = Text.trim(rawName, #char ' ');
    let email = Text.toLower(Text.trim(rawEmail, #char ' '));
    let projectUrl = Text.trim(rawProjectUrl, #char ' ');
    let useCase = Text.trim(rawUseCase, #char ' ');

    if (name.size() < 2 or name.size() > 80) {
      return #err("Name must be between 2 and 80 characters");
    };
    if (not isCleanAscii(name, false) or hasForbiddenMarkup(name)) {
      return #err("Name must use plain ASCII characters without emojis or HTML");
    };
    if (not isValidEmailAddress(email)) {
      return #err("Please enter a valid email address");
    };
    if (not isValidHttpsUrl(projectUrl)) {
      return #err("Project URL must be a valid https:// link");
    };
    if (useCase.size() > 1500) {
      return #err("Project description is too long (maximum 1500 characters)");
    };
    if (not isCleanAscii(useCase, true) or hasForbiddenMarkup(useCase)) {
      return #err("Description must use plain text only (no emojis, HTML, or SVG tags)");
    };
    let lowerUseCase = Text.toLower(useCase);
    if (Text.contains(lowerUseCase, #text("http://")) or Text.contains(lowerUseCase, #text("https://"))) {
      return #err("Do not include links in the description — use the Project URL field");
    };
    let words = countWords(useCase);
    if (words < 80) {
      return #err("Please write at least 80 words describing your project");
    };
    if (words > 150) {
      return #err("Please keep your description at 150 words or fewer");
    };

    let now = Time.now();
    if (now - earlyAccessWindowStart >= DAY_NANOS) {
      earlyAccessWindowStart := now;
      earlyAccessWindowCount := 0;
    };
    if (earlyAccessWindowCount >= MAX_EARLY_ACCESS_PER_DAY) {
      return #err("Daily application limit reached — please try again tomorrow");
    };

    switch (earlyAccessByEmail.get(email)) {
      case (?lastAt) {
        if (now - lastAt < DAY_NANOS) {
          return #err("An application from this email was already received today");
        };
      };
      case (null) {};
    };

    let adminSubject = "ICBucket Early Access Application: " # name;
    let adminHtml = EmailTemplate.renderEarlyAccessAdmin(name, email, projectUrl, useCase);
    let adminText = EmailTemplate.renderEarlyAccessAdminText(name, email, projectUrl, useCase);
    let adminKey = "ea-admin-" # email # "-" # Int.toText(now / DAY_NANOS);

    let adminRes = await HttpOutcall.sendResendEmailWithReplyTo(
      apiKey,
      fromEmail,
      earlyAccessInbox,
      email,
      adminSubject,
      adminHtml,
      adminText,
      adminKey,
      ?(transform)
    );

    switch (adminRes) {
      case (#err(e)) { return #err(e) };
      case (#ok(_)) {};
    };

    for ((k, at) in earlyAccessByEmail.entries()) {
      if (now - at >= DAY_NANOS) {
        ignore earlyAccessByEmail.remove(k);
      };
    };
    earlyAccessByEmail.add(email, now);
    earlyAccessWindowCount += 1;
    totalEmailsSent += 1;

    let thankSubject = "Thank you for applying to ICBucket Early Access";
    let thankHtml = EmailTemplate.renderEarlyAccessThankYou(name, projectUrl);
    let thankText = EmailTemplate.renderEarlyAccessThankYouText(name, projectUrl);
    let thankKey = "ea-thanks-" # email # "-" # Int.toText(now / DAY_NANOS);

    try {
      let thankRes = await HttpOutcall.sendResendEmailWithReplyTo(
        apiKey,
        fromEmail,
        email,
        earlyAccessInbox,
        thankSubject,
        thankHtml,
        thankText,
        thankKey,
        ?(transform)
      );
      switch (thankRes) {
        case (#ok(_)) { totalEmailsSent += 1 };
        case (#err(_)) {};
      };
    } catch (_) {};

    #ok(())
  };

  public shared(msg) func setEarlyAccessInbox(inbox: Text) : async () {
    assert isController(msg.caller);
    earlyAccessInbox := inbox;
  };

  public shared(msg) func setApiKey(key: Text) : async () {
    assert isController(msg.caller);
    apiKey := key;
  };

  public shared(msg) func setFromEmail(sender: Text) : async () {
    assert isController(msg.caller);
    fromEmail := sender;
  };

  public shared(msg) func setTimerActive(active: Bool) : async () {
    assert isController(msg.caller);
    timerActive := active;
  };

  public shared(msg) func setBackendPrincipal(p: Principal) : async () {
    assert isController(msg.caller);
    backendPrincipal := p;
  };

  public shared(msg) func setIccronPrincipal(p: Principal) : async () {
    assert isController(msg.caller);
    iccronPrincipal := p;
  };

  func extractReadableSummary(raw: Blob) : Text {
    let bytes = Blob.toArray(raw);
    let sizeText = Nat.toText(bytes.size()) # " bytes";
    var printable = "";
    var run = "";
    var i : Nat = 0;
    for (b in bytes.vals()) {
      let code = Nat8.toNat(b);
      if (code >= 32 and code <= 126 and code != 60 and code != 62) {
        run #= Char.toText(Nat32.toChar(Nat32.fromNat(code)));
      } else {
        if (run.size() >= 3 and run != "DIDL") {
          if (printable.size() > 0) printable #= " | ";
          printable #= run;
        };
        run := "";
      };
      i += 1;
      if (printable.size() >= 180) break;
    };
    if (run.size() >= 3 and run != "DIDL" and printable.size() < 180) {
      if (printable.size() > 0) printable #= " | ";
      printable #= run;
    };
    if (printable.size() == 0) sizeText else printable # " (" # sizeText # ")"
  };

  public shared(msg) func runQueryReport(
    targetCanister: Principal,
    methods: [Text],
    rawEmail: Text,
    reportTitle: Text,
  ) : async Result.Result<Text, Text> {
    if (msg.caller != iccronPrincipal and not isController(msg.caller)) {
      return #err("Unauthorized caller");
    };
    if (apiKey == "") {
      return #err("Resend API key not configured");
    };
    let email = Text.toLower(Text.trim(rawEmail, #char ' '));
    if (not isValidEmailAddress(email)) {
      return #err("Invalid email address");
    };
    if (methods.size() == 0 or methods.size() > 10) {
      return #err("Select between 1 and 10 query methods");
    };
    let now = Time.now();
    let cooldownKey = Principal.toText(targetCanister) # "|" # email;
    if (not isController(msg.caller)) {
      switch (queryReportCooldowns.get(cooldownKey)) {
        case (?lastAt) {
          if (now - lastAt < REPORT_COOLDOWN_NANOS) {
            return #err("Report cooldown active");
          };
        };
        case (null) ();
      };
    };

    var items : [EmailTemplate.QueryReportItem] = [];
    for (methodName in methods.vals()) {
      let cleanMethod = Text.trim(methodName, #char ' ');
      if (cleanMethod.size() > 0 and isCleanAscii(cleanMethod, false)) {
        try {
          let rawReply = await IC.call(targetCanister, cleanMethod, to_candid ());
          items := Array.concat(items, [{
            methodName = cleanMethod;
            ok = true;
            summary = extractReadableSummary(rawReply);
          }]);
        } catch (err) {
          items := Array.concat(items, [{
            methodName = cleanMethod;
            ok = false;
            summary = Error.message(err);
          }]);
        };
      };
    };

    if (items.size() == 0) {
      return #err("No valid query methods provided");
    };

    let cleanTitle = if (Text.trim(reportTitle, #char ' ').size() > 0 and isCleanAscii(reportTitle, false)) {
      Text.trim(reportTitle, #char ' ')
    } else {
      "Canister Query Report"
    };
    let canisterText = Principal.toText(targetCanister);
    let subject = "[ICPay] " # cleanTitle # " (" # canisterText # ")";
    let html = EmailTemplate.renderQueryReport(canisterText, cleanTitle, items);
    let text = EmailTemplate.renderQueryReportText(canisterText, cleanTitle, items);
    let idempotencyKey = "qr-" # canisterText # "-" # Int.toText(now / 1_000_000_000);
    let sendRes = await HttpOutcall.sendResendEmail(apiKey, fromEmail, email, subject, html, text, idempotencyKey, ?transform);
    switch (sendRes) {
      case (#ok(_)) {
        queryReportCooldowns.add(cooldownKey, now);
        totalEmailsSent += 1;
        #ok("Sent report for " # Nat.toText(items.size()) # " query(ies)")
      };
      case (#err(e)) { #err(e) };
    }
  };

  public shared(msg) func triggerManualSweep() : async Nat {
    assert isController(msg.caller);
    await runDailySweep()
  };

  public shared(msg) func restartTimer() : async () {
    assert isController(msg.caller);
    armSweepTimer<system>();
  };

  public shared query(msg) func getStatus() : async Types.NotifierStatus {
    assert isController(msg.caller);
    {
      subscribersCount = subscribers.size();
      totalEmailsSent = totalEmailsSent;
      lastSweepAt = lastSweepAt;
      timerActive = timerActive;
      backendCanisterId = backendPrincipal;
    }
  };

  // Ensures only one active recurring timer runs across upgrades.
  func armSweepTimer<system>() {
    switch (activeTimerId) {
      case (?tid) {
        Timer.cancelTimer(tid);
        activeTimerId := null;
      };
      case (null) ();
    };
    let tid = Timer.recurringTimer<system>(#hours 24, func() : async () {
      if (timerActive) {
        ignore await runDailySweep();
      };
    });
    activeTimerId := ?tid;
  };

  system func inspect({
    caller : Principal;
    arg : Blob;
    msg : {
      #submitEarlyAccess : () -> (rawName : Text, rawEmail : Text, rawProjectUrl : Text, rawUseCase : Text);
      #getEmail : Any;
      #getStatus : Any;
      #registerEmail : Any;
      #restartTimer : Any;
      #runQueryReport : Any;
      #setApiKey : Any;
      #setBackendPrincipal : Any;
      #setEarlyAccessInbox : Any;
      #setFromEmail : Any;
      #setIccronPrincipal : Any;
      #setTimerActive : Any;
      #transform : Any;
      #triggerManualSweep : Any;
      #unregisterEmail : Any;
    };
  }) : Bool {
    if (arg.size() > 16_384) return false;
    switch (msg) {
      case (#submitEarlyAccess(_)) { true };
      case (_) { not Principal.isAnonymous(caller) };
    }
  };

  armSweepTimer<system>();
};
