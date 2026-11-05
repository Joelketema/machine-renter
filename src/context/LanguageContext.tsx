import React, { createContext, useContext, useState, useEffect } from "react";

export type AppLanguage = "en" | "am";

const translations = {
  en: {
    brand: {
      role: "Machine Renter",
      name: "Fetann Machine",
      clientApp: "Client App",
      active: "Active",
      signOut: "Sign out",
    },
    support: {
      nav: "Support",
      title: "Contact Support",
      bubbleTitle: "Support Chat",
      subtitle: "We usually reply within one business day",
      category: "Category",
      categories: {
        General: "General Inquiry",
        Technical: "Technical Issue",
        Account: "Account",
        Machine: "Machine Rental",
        Payment: "Payment",
        Other: "Other",
      },
      message: "Message",
      messagePlaceholder: "Tell us how we can help you...",
      chatPlaceholder: "Type your message here...",
      messageRequired: "Please enter a message.",
      send: "Send",
      sending: "Sending...",
      success: "Your message has been sent to support.",
      failed: "Failed to send support message.",
      greeting: "Hello! Welcome to Fetann Machine support. How can we help you with your rentals or account today?",
      agentReply: "Thank you! We've received your request. Our support team will review it and get back to you shortly.",
      openFullModal: "Open full support form",
    },
    nav: {
      dashboard: "Dashboard",
      dashboardShort: "Home",
      projects: "Projects",
      requests: "Requests",
      contracts: "Contracts",
      reports: "Reports",
      settings: "Account & Settings",
      settingsShort: "Settings",
      searchPlaceholder: "Search projects, requests, contracts...",
    },
    status: {
      AVAILABLE: "Available",
      RENTED: "Rented",
      MAINTENANCE: "Maintenance",
      UNAVAILABLE: "Unavailable",
      APPROVED: "Verified",
      VERIFIED: "Verified",
      PENDING: "Pending",
      REJECTED: "Rejected",
      unknown: "Unknown",
      verifiedRenter: "Verified Renter",
      pendingVerification: "Pending Verification",
      verifiedUnit: "Verified Unit",
      verificationPending: "Verification Pending",
    },
    common: {
      refresh: "Refresh",
      reload: "Reload",
      cancel: "Cancel",
      save: "Save",
      edit: "Edit",
      delete: "Delete",
      close: "Close",
      clearSearch: "Clear Search",
      loading: "Loading...",
      noImage: "No Image",
      noImageAvailable: "No Image Available",
      location: "Location",
      none: "None",
      locked: "Locked",
    },
    dashboard: {
      loading: "Loading your dashboard...",
      welcome: "Welcome",
      subtitleFallback: "Manage your projects and machine rentals.",
      accountSettings: "Account Settings",
      projectsDesc: "Projects you need machines for",
      requestsDesc: "Machine requests you have sent",
      contractsDesc: "Your current and past rentals",
      reportsDesc: "Rental and spending summary",
    },
    projects: {
      title: "My Projects",
      description: "Projects you are renting machines for.",
      emptyTitle: "No projects yet",
      emptyDesc: "Your projects will show up here.",
    },
    requests: {
      title: "Machine Requests",
      description: "Machine requests you have sent to owners.",
      emptyTitle: "No requests yet",
      emptyDesc: "When you request a machine, it will show up here.",
    },
    contracts: {
      title: "Rental Contracts",
      description: "Your machine rental contracts.",
      emptyTitle: "No contracts yet",
      emptyDesc: "Once an owner accepts your request, the contract will show up here.",
    },
    reports: {
      title: "Reports",
      description: "Summary of your rentals and spending.",
      emptyTitle: "No reports yet",
      emptyDesc: "Reports will show up here once you start renting machines.",
    },
    settings: {
      title: "Renter Account & Settings",
      description:
        "Manage your enterprise profile, operational properties, security credentials, and portal preferences.",
      reloadProfile: "Reload Profile",
      usernameLabel: "Username",
      mobileLabel: "Mobile",
      notRegistered: "Not registered",
      changePassword: "Change Password",
      tinLabel: "TIN Identification",
      notProvided: "Not Provided",
      commercialEntity: "Commercial Entity",
      operationalRegion: "Operational Region",
      attributesTitle: "Account Attributes & Operational Fields",
      attributesDesc: "Live properties registered with the Fetann Machine network",
      propertiesCount: "{count} Properties",
      colField: "Field",
      colValue: "Value",
      colAction: "Action",
      themeTitle: "Theme & Appearance",
      themeDesc: "Customize portal appearance and color contrast",
      themeLight: "Light Theme",
      themeLightDesc: "Clean daytime contrast",
      themeDark: "Dark Theme",
      themeDarkDesc: "Deep dark mode",
      themeSystem: "System Default",
      themeSystemDesc: "Match device OS",
      passwordModalTitle: "Update Password",
      passwordModalDesc:
        "Enter your new security password below. Password must contain at least 6 characters.",
      newPasswordLabel: "New Password",
      newPasswordPlaceholder: "At least 6 characters",
      updatingPassword: "Updating...",
      savePassword: "Save Password",
    },
    auth: {
      footerNote: "Fetann Machine — Machine Renter Portal",
      login: {
        title: "Machine Renter Sign In",
        subtitle: "Enter your registered Mobile or Email to receive a security OTP.",
        usernameLabel: "Mobile or Email",
        usernamePlaceholder: "Enter your Mobile or Email",
        verifying: "Verifying ...",
        submitBtn: "Send Security OTP",
        newRenterPrompt: "New renter?",
        registerLink: "Register here",
        otpSentToast: "Security code sent. Please enter the OTP to continue.",
        noTokenError: "No authorization token received from the server.",
        invalidUsernameError: "Invalid. Please try again.",
        showcase: {
          headline: "Find the Right Machine for Every Project",
          subheadline:
            "Request machines, compare offers, and manage your rentals in one place.",
          opportunityTitle: "Your project shouldn't wait for machines.",
          opportunityBody:
            "Finding available equipment can slow your work down. Fetann connects you with verified machine owners so you get the machines you need on time.",
          benefits: [
            {
              title: "Find machines faster",
              desc: "Search available machines from verified owners near your project.",
            },
            {
              title: "Send requests easily",
              desc: "Request the machines you need and get offers from owners.",
            },
            {
              title: "Clear contracts",
              desc: "Keep rental agreements, dates and payments in one place.",
            },
            {
              title: "Track your projects",
              desc: "Use reports to follow machine use and rental costs.",
            },
          ],
          tagline: "Smarter leasing. Stronger projects.",
        },
      },
      register: {
        title: "Renter Registration",
        subtitle: "Create your renter account to find and rent machines for your projects.",
        credentialsSection: "Account Credentials (Required)",
        optionalBadge: "Optional",
        usernameLabel: "Username",
        usernamePlaceholder: "e.g. ethio_heavy",
        mobileLabel: "Mobile Number",
        mobilePlaceholder: "0911223344",
        businessSection: "Business Details",
        businessNameLabel: "Company / Business Name",
        businessNamePlaceholder: "e.g. Abyssinia Construction PLC",
        businessTypeLabel: "Business Type",
        soleProprietorship: "Sole Proprietorship",
        plc: "Private Limited Company (PLC)",
        shareCompany: "Share Company (SC)",
        partnership: "Partnership",
        industrySectorLabel: "Industry Sector",
        organizationTypeLabel: "Organization Type",
        locationSection: "Location Details",
        regionLabel: "Region",
        cityLabel: "City / Town",
        cityPlaceholder: "e.g. Addis Ababa",
        woredaLabel: "Woreda / Subcity",
        woredaPlaceholder: "e.g. Bole Subcity, Woreda 03",
        addressLabel: "Street Address",
        addressPlaceholder: "e.g. Bole Road, near Edna Mall",
        registering: "Registering renter account...",
        submitBtn: "Complete Registration",
        alreadyHaveAccount: "Already have an account?",
        signInLink: "Sign In here",
        successToast: "Account registered successfully! Please confirm your mobile number.",
        errorToast: "Failed to register renter account. Please check your details.",
      },
      otp: {
        title: "Security Verification Code",
        subtitle: 'Enter the verification code sent for account "{account}".',
        accountFallback: "your account",
        bannerText: "Two-factor renter authentication required.",
        otpLabel: "Verification Code (OTP)",
        otpPlaceholder: "Enter 6-digit code",
        verifying: "Verifying code...",
        submitBtn: "Authorize & Enter Portal",
        returnToSignIn: "Return to Sign In",
        enterUsernameFirstToast: "Please enter your Mobile or Email first.",
        successToast: "Authentication successful! Welcome to Fetann Machine.",
        invalidOtpError: "Invalid or expired OTP code.",
      },
      confirmMobile: {
        title: "Verify Mobile Number",
        subtitle: "Enter the verification OTP sent to your registered phone number.",
        bannerText:
          "A verification code has been dispatched to your mobile. Enter it below to activate your renter account.",
        mobileLabel: "Mobile Number",
        mobilePlaceholder: "0911223344",
        otpLabel: "Verification OTP Code",
        otpPlaceholder: "e.g. 123456",
        didntReceivePrompt: "Didn't receive the SMS code?",
        sendingCode: "Sending code...",
        resendIn: "Resend in {seconds}s",
        resendCode: "Resend Code",
        verifying: "Verifying OTP code...",
        submitBtn: "Confirm & Activate Mobile",
        alreadyVerified: "Already verified?",
        signInLink: "Sign In",
        invalidMobileToast: "Please enter a valid mobile number first.",
        otpResentToast: "New verification OTP code sent to your phone.",
        otpResendError: "Failed to regenerate OTP. Please try again.",
        successToast: "Mobile number verified successfully! You can now sign in.",
        errorToast: "Failed to verify mobile OTP. Please check the code and try again.",
      },
    },
  },
  am: {
    brand: {
      role: "የማሽን ተከራይ",
      name: "ፈጣን ማሽን",
      clientApp: "የደንበኛ መተግበሪያ",
      active: "ንቁ",
      signOut: "ውጣ",
    },
    support: {
      nav: "እገዛ",
      title: "የድጋፍ ቡድኑን ያግኙ",
      bubbleTitle: "የእገዛ ጭውውት",
      subtitle: "ብዙውን ጊዜ በአንድ የሥራ ቀን ውስጥ ምላሽ እንሰጣለን",
      category: "ምድብ",
      categories: {
        General: "አጠቃላይ ጥያቄ",
        Technical: "የቴክኒክ ችግር",
        Account: "አካውንት",
        Machine: "የማሽን ኪራይ",
        Payment: "ክፍያ",
        Other: "ሌላ",
      },
      message: "መልዕክት",
      messagePlaceholder: "እንዴት ልንረዳዎ እንደምንችል ይንገሩን...",
      chatPlaceholder: "መልዕክትዎን እዚህ ይፃፉ...",
      messageRequired: "እባክዎ መልዕክት ያስገቡ።",
      send: "ላክ",
      sending: "በመላክ ላይ...",
      success: "መልዕክትዎ ለድጋፍ ቡድኑ ተልኳል።",
      failed: "የድጋፍ መልዕክቱን መላክ አልተቻለም።",
      greeting: "ሰላም! ወደ ፈጣን ማሽን የድጋፍ አገልግሎት እንኳን በደህና መጡ። በኪራይዎ ወይም በመለያዎ ላይ እንዴት ልንረዳዎ እንችላለን?",
      agentReply: "እናመሰግናለን! መልዕክትዎ ደርሶናል። የድጋፍ ቡድናችን ተመልክቶ በቅርቡ ምላሽ ይሰጥዎታል።",
      openFullModal: "ሙሉውን የድጋፍ ቅጽ ክፈት",
    },
    nav: {
      dashboard: "ዳሽቦርድ",
      dashboardShort: "ዋና ገጽ",
      projects: "ፕሮጀክቶች",
      requests: "ጥያቄዎች",
      contracts: "ውሎች",
      reports: "ሪፖርቶች",
      settings: "መለያ እና ቅንብሮች",
      settingsShort: "ቅንብሮች",
      searchPlaceholder: "ፕሮጀክቶችን፣ ጥያቄዎችን፣ ውሎችን ይፈልጉ...",
    },
    status: {
      AVAILABLE: "ዝግጁ / ክፍት",
      RENTED: "የተከራየ",
      MAINTENANCE: "በጥገና ላይ",
      UNAVAILABLE: "ዝግጁ ያልሆነ",
      APPROVED: "የተረጋገጠ",
      VERIFIED: "የተረጋገጠ",
      PENDING: "በመጠባበቅ ላይ",
      REJECTED: "ውድቅ የተደረገ",
      unknown: "ያልታወቀ",
      verifiedRenter: "የተረጋገጠ ተከራይ",
      pendingVerification: "ማረጋገጫ በመጠባበቅ ላይ",
      verifiedUnit: "የተረጋገጠ ማሽን",
      verificationPending: "ማረጋገጫ በመጠባበቅ ላይ",
    },
    common: {
      refresh: "አድስ",
      reload: "ድጋሚ ጫን",
      cancel: "ሰርዝ",
      save: "አስቀምጥ",
      edit: "አስተካክል",
      delete: "አጥፋ",
      close: "ዝጋ",
      clearSearch: "ፍለጋ አጽዳ",
      loading: "በመጫን ላይ...",
      noImage: "ምስል የለም",
      noImageAvailable: "ምንም ምስል የለም",
      location: "ቦታ",
      none: "የለም",
      locked: "የተቆለፈ",
    },
    dashboard: {
      loading: "ዳሽቦርድዎን በመጫን ላይ...",
      welcome: "እንኳን ደህና መጡ",
      subtitleFallback: "ፕሮጀክቶችዎንና የማሽን ኪራዮችዎን እዚህ ያስተዳድሩ።",
      accountSettings: "የመለያ ቅንብሮች",
      projectsDesc: "ማሽን የሚያስፈልጋቸው ፕሮጀክቶች",
      requestsDesc: "የላኳቸው የማሽን ጥያቄዎች",
      contractsDesc: "አሁን ያሉና ያለፉ ኪራዮች",
      reportsDesc: "የኪራይና የወጪ ማጠቃለያ",
    },
    projects: {
      title: "የእኔ ፕሮጀክቶች",
      description: "ማሽን የሚከራዩላቸው ፕሮጀክቶች።",
      emptyTitle: "እስካሁን ምንም ፕሮጀክት የለም",
      emptyDesc: "ፕሮጀክቶችዎ እዚህ ይታያሉ።",
    },
    requests: {
      title: "የማሽን ጥያቄዎች",
      description: "ለማሽን ባለቤቶች የላኳቸው የማሽን ጥያቄዎች።",
      emptyTitle: "እስካሁን ምንም ጥያቄ የለም",
      emptyDesc: "ማሽን ሲጠይቁ ጥያቄው እዚህ ይታያል።",
    },
    contracts: {
      title: "የኪራይ ውሎች",
      description: "የማሽን ኪራይ ውሎችዎ።",
      emptyTitle: "እስካሁን ምንም ውል የለም",
      emptyDesc: "ባለቤቱ ጥያቄዎን ሲቀበል ውሉ እዚህ ይታያል።",
    },
    reports: {
      title: "ሪፖርቶች",
      description: "የኪራዮችዎና የወጪዎ ማጠቃለያ።",
      emptyTitle: "እስካሁን ምንም ሪፖርት የለም",
      emptyDesc: "ማሽን መከራየት ሲጀምሩ ሪፖርቶች እዚህ ይታያሉ።",
    },
    settings: {
      title: "የተከራይ መለያ እና ቅንብሮች",
      description:
        "የድርጅትዎን መገለጫ፣ የሥራ መረጃዎች፣ የይለፍ ቃል እና የገጽታ ምርጫዎችን ያስተዳድሩ።",
      reloadProfile: "መገለጫ አድስ",
      usernameLabel: "የተጠቃሚ ስም",
      mobileLabel: "ስልክ",
      notRegistered: "አልተመዘገበም",
      changePassword: "የይለፍ ቃል ቀይር",
      tinLabel: "የግብር ከፋይ መለያ (TIN)",
      notProvided: "አልተሞላም",
      commercialEntity: "የንግድ ዓይነት",
      operationalRegion: "የሥራ ክልል",
      attributesTitle: "የመለያ ዝርዝር መረጃዎች",
      attributesDesc: "በፈጣን ማሽን መድረክ ላይ የተመዘገቡ የመለያ መረጃዎች",
      propertiesCount: "{count} መረጃዎች",
      colField: "መስክ",
      colValue: "ዋጋ / መረጃ",
      colAction: "እርምጃ",
      themeTitle: "ገጽታ እና እይታ",
      themeDesc: "የመተግበሪያውን ቀለም እና የብርሃን ሁኔታ ይምረጡ",
      themeLight: "ብሩህ ገጽታ (Light)",
      themeLightDesc: "ለቀን ብርሃን ተስማሚ",
      themeDark: "ጨለማ ገጽታ (Dark)",
      themeDarkDesc: "ለዓይን ምቹ የሆነ ጨለማ ገጽታ",
      themeSystem: "የሲስተም ነባሪ",
      themeSystemDesc: "ከመሣሪያዎ ቅንብር ጋር የሚዛመድ",
      passwordModalTitle: "የይለፍ ቃል ይቀይሩ",
      passwordModalDesc:
        "አዲሱን የይለፍ ቃል ከታች ያስገቡ። የይለፍ ቃሉ ቢያንስ 6 ፊደላት ወይም ቁጥሮች መያዝ አለበት።",
      newPasswordLabel: "አዲስ የይለፍ ቃል",
      newPasswordPlaceholder: "ቢያንስ 6 ፊደላት/ቁጥሮች",
      updatingPassword: "በመቀየር ላይ...",
      savePassword: "የይለፍ ቃል አስቀምጥ",
    },
    auth: {
      footerNote: "ፈጣን ማሽን — የማሽን ተከራዮች መግቢያ",
      login: {
        title: "የማሽን ተከራይ መግቢያ",
        subtitle: "የማረጋገጫ ኮድ (OTP) ለመቀበል የተመዘገቡበትን የተጠቃሚ ስም ያስገቡ።",
        usernameLabel: "የተጠቃሚ ስልክ ወይም ኢሜል",
        usernamePlaceholder: "የተጠቃሚ ስልክ ወይም ኢሜልዎን ያስገቡ",
        verifying: "በማረጋገጥ ላይ...",
        submitBtn: "የማረጋገጫ ኮድ (OTP) ይላኩ",
        newRenterPrompt: "አዲስ ተከራይ ነዎት?",
        registerLink: "እዚህ ይመዝገቡ",
        otpSentToast: "የማረጋገጫ ኮድ ተልኳል። እባክዎ ለመቀጠል የደረሰዎትን OTP ያስገቡ።",
        noTokenError: "ከሰርቨር ምንም የማረጋገጫ ቶክን አልተገኘም።",
        invalidUsernameError: "የተጠቃሚ ስልክ ወይም ኢሜል ትክክል አይደለም። እባክዎ እንደገና ይሞክሩ።",
        showcase: {
          headline: "ለእያንዳንዱ ፕሮጀክት ትክክለኛውን ማሽን ያግኙ",
          subheadline:
            "ማሽን ይጠይቁ፣ ቅናሾችን ያወዳድሩ፣ ኪራዮችዎን በአንድ ቦታ ያስተዳድሩ።",
          opportunityTitle: "ፕሮጀክትዎ ማሽን መጠበቅ የለበትም።",
          opportunityBody:
            "ዝግጁ ማሽን ማግኘት ሥራዎን ሊያዘገይ ይችላል። ፈጣን ማሽን ከተረጋገጡ የማሽን ባለቤቶች ጋር ያገናኝዎታል፤ የሚፈልጉትን ማሽን በሰዓቱ ያገኛሉ።",
          benefits: [
            {
              title: "ማሽን በፍጥነት ያግኙ",
              desc: "በፕሮጀክትዎ አቅራቢያ ካሉ የተረጋገጡ ባለቤቶች ዝግጁ ማሽኖችን ይፈልጉ።",
            },
            {
              title: "በቀላሉ ይጠይቁ",
              desc: "የሚፈልጉትን ማሽን ይጠይቁ፤ ከባለቤቶች ቅናሽ ይቀበሉ።",
            },
            {
              title: "ግልጽ ውሎች",
              desc: "የኪራይ ውሎችን፣ ቀናትንና ክፍያዎችን በአንድ ቦታ ይያዙ።",
            },
            {
              title: "ፕሮጀክቶችዎን ይከታተሉ",
              desc: "የማሽን አጠቃቀምና የኪራይ ወጪን በሪፖርቶች ይከታተሉ።",
            },
          ],
          tagline: "ብልጥ ኪራይ። ጠንካራ ፕሮጀክቶች።",
        },
      },
      register: {
        title: "የማሽን ተከራይ ምዝገባ",
        subtitle: "ለፕሮጀክቶችዎ ማሽን ለማግኘትና ለመከራየት የተከራይ መለያ ይፍጠሩ።",
        credentialsSection: "የመለያ መረጃዎች (አስፈላጊ)",
        optionalBadge: "አማራጭ",
        usernameLabel: "የተጠቃሚ ስም (Username)",
        usernamePlaceholder: "ምሳሌ፦ ethio_heavy",
        mobileLabel: "የሞባይል ስልክ ቁጥር",
        mobilePlaceholder: "0911223344",
        businessSection: "የድርጅት / የንግድ መረጃ",
        businessNameLabel: "የድርጅት / የንግድ ስም",
        businessNamePlaceholder: "ምሳሌ፦ አቢሲኒያ ኮንስትራክሽን ኃ/የተ/የግ/ማ",
        businessTypeLabel: "የንግድ ዓይነት",
        soleProprietorship: "የግል ንግድ (Sole Proprietorship)",
        plc: "ኃላፊነቱ የተወሰነ የግል ማኅበር (PLC)",
        shareCompany: "አክሲዮን ማኅበር (SC)",
        partnership: "የሽርክና ማኅበር",
        industrySectorLabel: "የሥራ ዘርፍ",
        organizationTypeLabel: "የተቋም ዓይነት",
        locationSection: "የአድራሻ መረጃ",
        regionLabel: "ክልል / ከተማ አስተዳደር",
        cityLabel: "ከተማ",
        cityPlaceholder: "ምሳሌ፦ አዲስ አበባ",
        woredaLabel: "ክፍለ ከተማ / ወረዳ",
        woredaPlaceholder: "ምሳሌ፦ ቦሌ ክፍለ ከተማ፣ ወረዳ 03",
        addressLabel: "ልዩ ቦታ / አድራሻ",
        addressPlaceholder: "ምሳሌ፦ ቦሌ መንገድ፣ ኤድና ሞል አጠገብ",
        registering: "መለያ በመመዝገብ ላይ...",
        submitBtn: "ምዝገባውን ያጠናቅቁ",
        alreadyHaveAccount: "ቀደም ብለው የተመዘገበ መለያ አለዎት?",
        signInLink: "እዚህ ይግቡ",
        successToast: "መለያዎ በተሳካ ሁኔታ ተመዝግቧል! እባክዎ የሞባይል ቁጥርዎን ያረጋግጡ።",
        errorToast: "መለያ መመዝገብ አልተቻለም። እባክዎ መረጃዎን አረጋግጠው እንደገና ይሞክሩ።",
      },
      otp: {
        title: "የደህንነት ማረጋገጫ ኮድ",
        subtitle: 'ለመለያ "{account}" የተላከውን የማረጋገጫ ኮድ ያስገቡ።',
        accountFallback: "የእርስዎ መለያ",
        bannerText: "የተከራይ መለያ ባለ ሁለት ደረጃ ማረጋገጫ ያስፈልጋል።",
        otpLabel: "የማረጋገጫ ኮድ (OTP)",
        otpPlaceholder: "ባለ 6 አኃዝ ኮድ ያስገቡ",
        verifying: "ኮዱን በማረጋገጥ ላይ...",
        submitBtn: "አረጋግጥ እና ወደ ዳሽቦርድ ግባ",
        returnToSignIn: "ወደ መግቢያ ገጽ ይመለሱ",
        enterUsernameFirstToast: "እባክዎ መጀመሪያ የተጠቃሚ ስልክ ወይም ኢሜልዎን ያስገቡ።",
        successToast: "ማረጋገጫው ተሳክቷል! እንኳን ወደ ፈጣን ማሽን በደህና መጡ።",
        invalidOtpError: "የተሳሳተ ወይም ጊዜው ያለፈበት የማረጋገጫ ኮድ።",
      },
      confirmMobile: {
        title: "የሞባይል ቁጥር ማረጋገጫ",
        subtitle: "ወደ ተመዘገበው የሞባይል ስልክ ቁጥርዎ የተላከውን የማረጋገጫ ኮድ (OTP) ያስገቡ።",
        bannerText:
          "የማረጋገጫ ኮድ ወደ ሞባይል ስልክዎ ተልኳል። የተከራይ መለያዎን ለማስጀመር ከታች ያስገቡት።",
        mobileLabel: "የሞባይል ስልክ ቁጥር",
        mobilePlaceholder: "0911223344",
        otpLabel: "የማረጋገጫ ኮድ (OTP)",
        otpPlaceholder: "ምሳሌ፦ 123456",
        didntReceivePrompt: "የኤስኤምኤስ (SMS) ኮድ አልደረሰዎትም?",
        sendingCode: "ኮድ በመላክ ላይ...",
        resendIn: "በ {seconds} ሰከንድ ውስጥ ድጋሚ ይላኩ",
        resendCode: "ኮድ ድጋሚ ይላኩ",
        verifying: "ኮዱን በማረጋገጥ ላይ...",
        submitBtn: "አረጋግጥ እና ሞባይል አስጀምር",
        alreadyVerified: "ቀደም ብለው አረጋግጠዋል?",
        signInLink: "ይግቡ",
        invalidMobileToast: "እባክዎ መጀመሪያ ትክክለኛ የሞባይል ስልክ ቁጥር ያስገቡ።",
        otpResentToast: "አዲስ የማረጋገጫ ኮድ ወደ ስልክዎ ተልኳል።",
        otpResendError: "ኮድ ድጋሚ መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
        successToast: "የሞባይል ቁጥርዎ በተሳካ ሁኔታ ተረጋግጧል! አሁን መግባት ይችላሉ።",
        errorToast: "የሞባይል ኮዱን ማረጋገጥ አልተቻለም። እባክዎ ኮዱን አረጋግጠው እንደገና ይሞክሩ።",
      },
    },
  },
};

export type TranslationsType = typeof translations.en;

interface LanguageContextType {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: TranslationsType;
  translateStatus: (status?: string | null) => string;
}

const STORAGE_KEY = "appLang";

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "en" ? "en" : "am";
  });

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next;
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = translations[lang];

  const translateStatus = (status?: string | null): string => {
    const s = (status || "").toUpperCase().trim();
    if (!s) return t.status.unknown;
    if (s in t.status) {
      return (t.status as Record<string, string>)[s];
    }
    return status || t.status.unknown;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, translateStatus }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

