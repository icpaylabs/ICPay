import Nat "mo:core/Nat";
import Text "mo:core/Text";

module {
  private let PRIMARY : Text = "#d61f69";
  private let SITE_URL : Text = "https://icpay.cloud";
  private let CDN_URL : Text = "https://cdn.icpay.cloud";
  private let LOGO_URL : Text = "https://cdn.icpay.cloud/cloud/aimes/images/logo/icpay/untitled_design.png";

  func escapeHtml(t: Text) : Text {
    var out = "";
    for (c in t.chars()) {
      if (c == '&') {
        out := out # "&amp;";
      } else if (c == '<') {
        out := out # "&lt;";
      } else if (c == '>') {
        out := out # "&gt;";
      } else if (c == '\"') {
        out := out # "&quot;";
      } else if (c == '\'') {
        out := out # "&#39;";
      } else {
        out := out # Text.fromChar(c);
      };
    };
    out
  };

  func bucketDashboardUrl(bucketId: Text) : Text {
    SITE_URL # "/bucket?id=" # bucketId
  };

  func ctaButton(href: Text, buttonText: Text) : Text {
    "<table role=\"presentation\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:24px 0 28px 0;width:100%;\">" #
    "<tr><td align=\"center\">" #
    "<a href=\"" # href # "\" target=\"_blank\" style=\"background-color:" # PRIMARY # ";color:#ffffff;display:block;width:100%;box-sizing:border-box;text-align:center;padding:13px 24px;font-size:15px;font-weight:600;text-decoration:none;border-radius:9999px;line-height:20px;\">" #
    buttonText #
    "</a></td></tr></table>"
  };

  func wrapLayout(title: Text, bodyHtml: Text) : Text {
    "<!DOCTYPE html PUBLIC \"-//W3C//DTD XHTML 1.0 Transitional//EN\" \"http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd\">" #
    "<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\">" #
    "<head>" #
    "<meta http-equiv=\"Content-Type\" content=\"text/html; charset=UTF-8\" />" #
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />" #
    "<meta name=\"format-detection\" content=\"telephone=no\" />" #
    "<title>" # title # "</title>" #
    "<style type=\"text/css\">" #
    "body, table, td, p, a, li { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }" #
    "body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827; }" #
    "a { color: " # PRIMARY # "; text-decoration: underline; }" #
    "@media screen and (max-width: 600px) {" #
    ".email-container { width: 100% !important; padding: 12px !important; }" #
    ".content-cell { padding: 20px 12px !important; }" #
    "}" #
    "</style>" #
    "</head>" #
    "<body style=\"margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;\">" #
    "<table role=\"presentation\" width=\"100%\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"background-color:#ffffff;margin:0;padding:24px 0 48px 0;width:100%;\">" #
    "<tr><td align=\"center\" style=\"padding:0 12px;\">" #
    "<table role=\"presentation\" class=\"email-container\" width=\"600\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"width:100%;max-width:600px;background-color:#ffffff;border:none;margin:0 auto;\">" #
    "<tr><td align=\"center\" style=\"padding:24px 16px 20px 16px;text-align:center;\">" #
    "<table role=\"presentation\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:0 auto;\">" #
    "<tr><td align=\"center\">" #
    "<a href=\"" # SITE_URL # "\" target=\"_blank\" style=\"text-decoration:none;display:inline-block;border-radius:40%;overflow:hidden;\">" #
    "<img src=\"" # LOGO_URL # "\" width=\"48\" height=\"48\" alt=\"ICPay Cloud\" style=\"display:block;width:48px;height:48px;margin:0 auto;border:0;border-radius:40%;outline:none;\" />" #
    "</a></td></tr>" #
    "<tr><td align=\"center\" style=\"padding-top:12px;\">" #
    "<div style=\"margin:0 0 4px 0;font-size:22px;line-height:1.35;font-weight:700;color:" # PRIMARY # ";letter-spacing:0.4px;\">ICPay Cloud</div>" #
    "<div style=\"margin:0;font-size:14px;line-height:1.4;font-weight:400;color:#4b5563;\">On-Chain Storage &amp; Wallet Infrastructure</div>" #
    "</td></tr></table></td></tr>" #
    "<tr><td style=\"padding:4px 16px 12px 16px;\">" #
    "<div style=\"border-top:1px solid #e5e7eb;line-height:1px;font-size:1px;\">&nbsp;</div>" #
    "</td></tr>" #
    "<tr><td class=\"content-cell\" style=\"padding:16px 16px 24px 16px;font-size:15px;line-height:24px;color:#111827;\">" #
    bodyHtml #
    "<table role=\"presentation\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin-top:24px;\">" #
    "<tr><td style=\"font-size:14px;line-height:22px;color:#111827;\">" #
    "Regards,<br />" #
    "<strong style=\"color:#111827;font-weight:600;\">ICPay Cloud Team</strong><br />" #
    "<a href=\"" # SITE_URL # "\" target=\"_blank\" style=\"color:" # PRIMARY # ";text-decoration:none;font-weight:500;\">icpay.cloud</a>" #
    "</td></tr></table></td></tr>" #
    "<tr><td style=\"padding:24px 16px 16px 16px;border-top:1px solid #e5e7eb;text-align:center;\">" #
    "<p style=\"margin:0 0 10px 0;font-size:12px;line-height:18px;color:#6b7280;\">" #
    "<a href=\"" # SITE_URL # "/bucket/docs\" target=\"_blank\" style=\"color:#6b7280;text-decoration:none;margin:0 6px;\">Documentation</a> &bull; " #
    "<a href=\"https://github.com/icpaylabs\" target=\"_blank\" style=\"color:#6b7280;text-decoration:none;margin:0 6px;\">GitHub</a> &bull; " #
    "<a href=\"https://x.com/IcpayOfficial\" target=\"_blank\" style=\"color:#6b7280;text-decoration:none;margin:0 6px;\">X</a> &bull; " #
    "<a href=\"https://www.linkedin.com/company/icpay\" target=\"_blank\" style=\"color:#6b7280;text-decoration:none;margin:0 6px;\">LinkedIn</a> &bull; " #
    "<a href=\"" # SITE_URL # "/transparency\" target=\"_blank\" style=\"color:#6b7280;text-decoration:none;margin:0 6px;\">Transparency</a> &bull; " #
    "<a href=\"" # SITE_URL # "/dmca\" target=\"_blank\" style=\"color:#6b7280;text-decoration:none;margin:0 6px;\">DMCA</a> &bull; " #
    "<a href=\"mailto:contact@icpay.cloud\" style=\"color:#6b7280;text-decoration:none;margin:0 6px;\">contact@icpay.cloud</a>" #
    "</p>" #
    "<p style=\"margin:0 0 6px 0;font-size:11px;line-height:16px;color:#9ca3af;\">" #
    "Open-source notification &bull; <a href=\"" # SITE_URL # "/bucket\" target=\"_blank\" style=\"color:#6b7280;text-decoration:underline;\">Manage alerts</a> or <a href=\"mailto:contact@icpay.cloud?subject=Unsubscribe\" style=\"color:#6b7280;text-decoration:underline;\">Unsubscribe</a>" #
    "</p>" #
    "<p style=\"margin:0;font-size:11px;line-height:16px;color:#9ca3af;\">" #
    "&copy; 2026 ICPay Labs &bull; Automated notification via icpay_notifier." #
    "</p></td></tr></table></td></tr></table></body></html>"
  };

  public func renderBucketCreated(
    bucketName: Text,
    bucketId: Text,
    capacityLabel: Text
  ) : Text {
    let dashboardUrl = bucketDashboardUrl(bucketId);
    let body =
      "<p style=\"margin:0 0 16px 0;\">Hello,</p>" #
      "<p style=\"margin:0 0 16px 0;\">" #
      "Your ICPay Cloud storage bucket <strong>" # bucketName # "</strong> has been provisioned and is now active on the Internet Computer." #
      "</p>" #
      "<p style=\"margin:0 0 18px 0;color:#4b5563;font-size:14px;line-height:22px;\">" #
      "You can upload files from the dashboard, generate scoped API keys (<code style=\"background-color:#f3f4f6;color:#111827;padding:2px 6px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:13px;\">icp_cloud_*</code>), or connect S3-compatible SDKs via <a href=\"" # CDN_URL # "\" target=\"_blank\" style=\"color:" # PRIMARY # ";text-decoration:none;\">cdn.icpay.cloud</a>." #
      "</p>" #
      "<table role=\"presentation\" width=\"100%\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:20px 0 24px 0;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;\">" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Bucket Name</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;word-break:break-word;\">" # bucketName # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Bucket ID</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#111827;word-break:break-all;\">" # bucketId # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Storage Capacity</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;\">" # capacityLabel # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;font-size:14px;color:#6b7280;\">Status</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;font-size:14px;font-weight:600;color:#111827;\">Active</td></tr>" #
      "</table>" #
      ctaButton(dashboardUrl, "Open Bucket Dashboard") #
      "<p style=\"margin:0;font-size:13px;line-height:20px;color:#6b7280;\">" #
      "Public assets are delivered through <a href=\"" # CDN_URL # "\" target=\"_blank\" style=\"color:" # PRIMARY # ";text-decoration:none;\">cdn.icpay.cloud</a> with zero bandwidth fees." #
      "</p>";

    wrapLayout("ICPay Cloud Bucket Provisioned", body)
  };

  public func renderBucketCreatedText(
    bucketName: Text,
    bucketId: Text,
    capacityLabel: Text
  ) : Text {
    let dashboardUrl = bucketDashboardUrl(bucketId);
    "Hello,\n\n" #
    "Your ICPay Cloud storage bucket \"" # bucketName # "\" has been provisioned and is now active.\n\n" #
    "Bucket Name: " # bucketName # "\n" #
    "Bucket ID: " # bucketId # "\n" #
    "Storage Capacity: " # capacityLabel # "\n" #
    "Status: Active\n\n" #
    "Open Bucket Dashboard: " # dashboardUrl # "\n" #
    "CDN Endpoint: " # CDN_URL # "\n\n" #
    "Regards,\nICPay Cloud Team\n" # SITE_URL # "\n"
  };

  public func renderExpirySoon(
    bucketName: Text,
    bucketId: Text,
    daysLeft: Nat
  ) : Text {
    let daysStr = Nat.toText(daysLeft);
    let renewUrl = bucketDashboardUrl(bucketId);
    let body =
      "<p style=\"margin:0 0 16px 0;\">Hello,</p>" #
      "<p style=\"margin:0 0 16px 0;\">" #
      "Your ICPay Cloud storage bucket <strong>" # bucketName # "</strong> has <strong>" # daysStr # " day(s)</strong> remaining on its current lease." #
      "</p>" #
      "<p style=\"margin:0 0 18px 0;color:#4b5563;font-size:14px;line-height:22px;\">" #
      "Please renew your storage plan to maintain uninterrupted uploads and public CDN delivery at <a href=\"" # CDN_URL # "\" target=\"_blank\" style=\"color:" # PRIMARY # ";text-decoration:none;\">cdn.icpay.cloud</a>." #
      "</p>" #
      "<table role=\"presentation\" width=\"100%\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:20px 0 24px 0;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;\">" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Bucket Name</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;word-break:break-word;\">" # bucketName # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Bucket ID</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#111827;word-break:break-all;\">" # bucketId # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;font-size:14px;color:#6b7280;\">Time Remaining</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;font-size:14px;font-weight:600;color:" # PRIMARY # ";\">" # daysStr # " day(s)</td></tr>" #
      "</table>" #
      ctaButton(renewUrl, "Renew Storage Plan") #
      "<p style=\"margin:0 0 10px 0;font-size:14px;font-weight:600;color:#111827;\">Lease Expiry Policy</p>" #
      "<ul style=\"margin:0 0 16px 0;padding-left:20px;font-size:13px;line-height:21px;color:#4b5563;\">" #
      "<li style=\"margin-bottom:4px;\"><strong>Days 1–7 (Grace Period):</strong> Uploads are paused; existing files remain accessible on CDN.</li>" #
      "<li style=\"margin-bottom:4px;\"><strong>Days 8–21 (Frozen Period):</strong> Public CDN delivery is paused; owner access remains available for renewal.</li>" #
      "<li><strong>After Day 21:</strong> Unrenewed storage is permanently reclaimed.</li>" #
      "</ul>" #
      "<p style=\"margin:0;font-size:13px;line-height:20px;color:#6b7280;\">" #
      "Renewing stacks unused time and preserves all existing file URLs and API keys." #
      "</p>";

    wrapLayout("Storage Lease Renewal Notice", body)
  };

  public func renderExpirySoonText(
    bucketName: Text,
    bucketId: Text,
    daysLeft: Nat
  ) : Text {
    let daysStr = Nat.toText(daysLeft);
    let renewUrl = bucketDashboardUrl(bucketId);
    "Hello,\n\n" #
    "Your ICPay Cloud storage bucket \"" # bucketName # "\" has " # daysStr # " day(s) remaining on its current lease.\n\n" #
    "Bucket Name: " # bucketName # "\n" #
    "Bucket ID: " # bucketId # "\n" #
    "Time Remaining: " # daysStr # " day(s)\n\n" #
    "Renew Storage Plan: " # renewUrl # "\n\n" #
    "Lease Expiry Policy:\n" #
    "- Days 1-7 (Grace Period): Uploads paused; existing files remain accessible on CDN.\n" #
    "- Days 8-21 (Frozen Period): Public CDN paused; owner can still renew.\n" #
    "- After Day 21: Unrenewed storage is permanently reclaimed.\n\n" #
    "Regards,\nICPay Cloud Team\n" # SITE_URL # "\n"
  };

  public func renderGracePeriod(
    bucketName: Text,
    bucketId: Text
  ) : Text {
    let renewUrl = bucketDashboardUrl(bucketId);
    let body =
      "<p style=\"margin:0 0 16px 0;\">Hello,</p>" #
      "<p style=\"margin:0 0 16px 0;\">" #
      "The storage lease for bucket <strong>" # bucketName # "</strong> has expired and entered the <strong>7-day read-only grace period</strong>." #
      "</p>" #
      "<p style=\"margin:0 0 18px 0;color:#4b5563;font-size:14px;line-height:22px;\">" #
      "Public CDN delivery at <a href=\"" # CDN_URL # "\" target=\"_blank\" style=\"color:" # PRIMARY # ";text-decoration:none;\">cdn.icpay.cloud</a> remains online during the grace period, while new uploads and modifications are paused until renewal." #
      "</p>" #
      "<table role=\"presentation\" width=\"100%\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:20px 0 24px 0;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;\">" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Bucket Name</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;word-break:break-word;\">" # bucketName # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Bucket ID</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#111827;word-break:break-all;\">" # bucketId # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;font-size:14px;color:#6b7280;\">Current Status</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;font-size:14px;font-weight:600;color:#b91c1c;\">Expired (Grace Period)</td></tr>" #
      "</table>" #
      ctaButton(renewUrl, "Renew Bucket Plan") #
      "<p style=\"margin:0 0 10px 0;font-size:14px;font-weight:600;color:#111827;\">Lifecycle Timeline</p>" #
      "<ul style=\"margin:0 0 16px 0;padding-left:20px;font-size:13px;line-height:21px;color:#4b5563;\">" #
      "<li style=\"margin-bottom:4px;\"><strong>Days 1–7 (Grace Period):</strong> Public CDN remains online; uploads paused.</li>" #
      "<li style=\"margin-bottom:4px;\"><strong>Days 8–21 (Frozen Period):</strong> Public CDN disabled; owner can still renew.</li>" #
      "<li><strong>After Day 21:</strong> Unrenewed storage is permanently reclaimed.</li>" #
      "</ul>" #
      "<p style=\"margin:0;font-size:13px;line-height:20px;color:#6b7280;\">" #
      "Renewing immediately restores full write access without changing existing file URLs or API credentials." #
      "</p>";

    wrapLayout("Storage Lease Expired — Grace Period", body)
  };

  public func renderGracePeriodText(
    bucketName: Text,
    bucketId: Text
  ) : Text {
    let renewUrl = bucketDashboardUrl(bucketId);
    "Hello,\n\n" #
    "The storage lease for your ICPay Cloud bucket \"" # bucketName # "\" has expired and entered the 7-day read-only grace period.\n\n" #
    "Bucket Name: " # bucketName # "\n" #
    "Bucket ID: " # bucketId # "\n" #
    "Status: Expired (Grace Period)\n\n" #
    "Renew Bucket Plan: " # renewUrl # "\n\n" #
    "Lifecycle Timeline:\n" #
    "- Days 1-7 (Grace Period): Public CDN remains online; uploads paused.\n" #
    "- Days 8-21 (Frozen Period): Public CDN disabled; owner can still renew.\n" #
    "- After Day 21: Unrenewed storage is permanently reclaimed.\n\n" #
    "Regards,\nICPay Cloud Team\n" # SITE_URL # "\n"
  };

  public func renderEarlyAccessAdmin(
    applicantName: Text,
    applicantEmail: Text,
    projectUrl: Text,
    useCase: Text
  ) : Text {
    let safeName = escapeHtml(applicantName);
    let safeEmail = escapeHtml(applicantEmail);
    let safeUrl = escapeHtml(projectUrl);
    let safeUseCase = escapeHtml(useCase);
    let body =
      "<p style=\"margin:0 0 16px 0;\">New ICBucket Early Access application received.</p>" #
      "<table role=\"presentation\" width=\"100%\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:16px 0 20px 0;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;\">" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Applicant</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;\">" # safeName # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Email</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;\">" # safeEmail # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;font-size:14px;color:#6b7280;\">Project URL</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#111827;word-break:break-all;\"><a href=\"" # safeUrl # "\" target=\"_blank\" style=\"color:" # PRIMARY # ";text-decoration:none;\">" # safeUrl # "</a></td></tr>" #
      "</table>" #
      "<p style=\"margin:0 0 8px 0;font-size:13px;font-weight:600;color:#111827;\">Project Description</p>" #
      "<div style=\"margin:0 0 20px 0;padding:14px 16px;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;font-size:14px;line-height:22px;color:#374151;white-space:pre-wrap;\">" # safeUseCase # "</div>" #
      "<p style=\"margin:0;font-size:13px;line-height:20px;color:#6b7280;\">Reply directly to this email to send the applicant their eligibility update and coupon code.</p>";

    wrapLayout("ICBucket Early Access Application", body)
  };

  public func renderEarlyAccessAdminText(
    applicantName: Text,
    applicantEmail: Text,
    projectUrl: Text,
    useCase: Text
  ) : Text {
    "New ICBucket Early Access application received.\n\n" #
    "Applicant: " # applicantName # "\n" #
    "Email: " # applicantEmail # "\n" #
    "Project URL: " # projectUrl # "\n\n" #
    "Project Description:\n" # useCase # "\n\n" #
    "Reply directly to this email to send the applicant their eligibility update and coupon code.\n"
  };

  public func renderEarlyAccessThankYou(
    applicantName: Text,
    projectUrl: Text
  ) : Text {
    let safeName = escapeHtml(applicantName);
    let safeUrl = escapeHtml(projectUrl);
    let body =
      "<p style=\"margin:0 0 16px 0;\">Hello " # safeName # ",</p>" #
      "<p style=\"margin:0 0 16px 0;\">" #
      "Thank you for applying to the <strong>ICBucket Early Access Program</strong>." #
      "</p>" #
      "<p style=\"margin:0 0 18px 0;color:#4b5563;font-size:14px;line-height:22px;\">" #
      "We have received your application and our team is reviewing your project details. We will update you on your eligibility and send your access coupon by email shortly." #
      "</p>" #
      "<table role=\"presentation\" width=\"100%\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:20px 0 24px 0;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;\">" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Program</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;font-weight:600;color:#111827;\">ICBucket Early Access</td></tr>" #
      "<tr><td style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:14px;color:#6b7280;\">Submitted Project</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#111827;word-break:break-all;\">" # safeUrl # "</td></tr>" #
      "<tr><td style=\"padding:12px 16px;font-size:14px;color:#6b7280;\">Status</td>" #
      "<td align=\"right\" style=\"padding:12px 16px;font-size:14px;font-weight:600;color:#111827;\">Under Review</td></tr>" #
      "</table>" #
      ctaButton(SITE_URL # "/icbucket", "Explore ICBucket") #
      "<p style=\"margin:0;font-size:13px;line-height:20px;color:#6b7280;\">" #
      "If you have additional context to share, you can reply directly to this email." #
      "</p>";

    wrapLayout("Thank You — ICBucket Early Access", body)
  };

  public func renderEarlyAccessThankYouText(
    applicantName: Text,
    projectUrl: Text
  ) : Text {
    "Hello " # applicantName # ",\n\n" #
    "Thank you for applying to the ICBucket Early Access Program.\n\n" #
    "We have received your application for " # projectUrl # " and our team is reviewing your project details. We will update you on your eligibility and send your access coupon by email shortly.\n\n" #
    "Explore ICBucket: " # SITE_URL # "/icbucket\n\n" #
    "Regards,\nICPay Cloud Team\n" # SITE_URL # "\n"
  };

  public type QueryReportItem = {
    methodName: Text;
    ok: Bool;
    summary: Text;
  };

  public func renderQueryReport(
    targetCanisterId: Text,
    reportTitle: Text,
    items: [QueryReportItem]
  ) : Text {
    let safeTitle = escapeHtml(reportTitle);
    let safeCanister = escapeHtml(targetCanisterId);
    var rows = "";
    for (item in items.vals()) {
      let safeMethod = escapeHtml(item.methodName);
      let safeSummary = escapeHtml(item.summary);
      let statusBadge = if (item.ok) {
        "<span style=\"color:#15803d;font-weight:600;\">OK</span>"
      } else {
        "<span style=\"color:#b91c1c;font-weight:600;\">ERR</span>"
      };
      rows #=
        "<tr>" #
        "<td style=\"padding:10px 14px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#111827;\">" # safeMethod # "</td>" #
        "<td style=\"padding:10px 14px;border-bottom:1px solid #e5e7eb;font-size:12px;\">" # statusBadge # "</td>" #
        "<td style=\"padding:10px 14px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#374151;word-break:break-word;\">" # safeSummary # "</td>" #
        "</tr>";
    };
    let body =
      "<p style=\"margin:0 0 12px 0;font-size:16px;font-weight:600;color:#111827;\">" # safeTitle # "</p>" #
      "<p style=\"margin:0 0 18px 0;font-size:13px;color:#4b5563;\">Canister: <code style=\"font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#111827;\">" # safeCanister # "</code></p>" #
      "<table role=\"presentation\" width=\"100%\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:16px 0 24px 0;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;\">" #
      "<tr style=\"background-color:#f3f4f6;\">" #
      "<th align=\"left\" style=\"padding:10px 14px;border-bottom:1px solid #e5e7eb;font-size:12px;color:#6b7280;\">Query</th>" #
      "<th align=\"left\" style=\"padding:10px 14px;border-bottom:1px solid #e5e7eb;font-size:12px;color:#6b7280;\">Status</th>" #
      "<th align=\"left\" style=\"padding:10px 14px;border-bottom:1px solid #e5e7eb;font-size:12px;color:#6b7280;\">Output</th>" #
      "</tr>" #
      rows #
      "</table>" #
      ctaButton(SITE_URL # "/canister/tools", "Open Canister Dashboard") #
      "<p style=\"margin:0;font-size:12px;line-height:18px;color:#6b7280;\">Automated canister query report scheduled via icCron and delivered by icpay_notifier.</p>";

    wrapLayout(safeTitle, body)
  };

  public func renderQueryReportText(
    targetCanisterId: Text,
    reportTitle: Text,
    items: [QueryReportItem]
  ) : Text {
    var out = reportTitle # "\nCanister: " # targetCanisterId # "\n\n";
    for (item in items.vals()) {
      let tag = if (item.ok) "OK" else "ERR";
      out #= "- " # item.methodName # " [" # tag # "]: " # item.summary # "\n";
    };
    out # "\nOpen Canister Dashboard: " # SITE_URL # "/canister/tools\n"
  };
};
