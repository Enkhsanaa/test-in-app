/**
 * Chrome Browser Opener for In-App Browsers
 * Attempts to open mongoltest.mn in Chrome browser when opened in Facebook/Instagram in-app browser
 * Falls back to default browser if Chrome is not available
 */

class ChromeOpener {
  constructor() {
    this.chromeScheme = "googlechrome://";
    this.fallbackScheme = "https://";
    this.targetUrl = "https://mongoltest.mn"; // Static URL
  }

  /**
   * Detect if current browser is an in-app browser (Facebook, Instagram, etc.)
   */
  isInAppBrowser() {
    const userAgent = navigator.userAgent.toLowerCase();

    // Common in-app browser identifiers
    const inAppBrowsers = [
      "fban", // Facebook Android
      "fbios", // Facebook iOS
      "instagram", // Instagram
      "line", // LINE
      "twitter", // Twitter
      "snapchat", // Snapchat
      "whatsapp", // WhatsApp
      "telegram", // Telegram
      "linkedin", // LinkedIn
      "pinterest", // Pinterest
      "tiktok", // TikTok
      "wechat", // WeChat
      "fb_iab", // Facebook in-app browser
      "instagram_iab", // Instagram in-app browser
      "webview", // Generic webview
      "wv", // Android WebView
      "mobile safari", // iOS Safari (often used in in-app browsers)
    ];

    return inAppBrowsers.some((browser) => userAgent.includes(browser));
  }

  /**
   * Detect if Chrome is installed and available
   */
  isChromeInstalled() {
    // Check if we're already in Chrome
    if (this.isChromeBrowser()) {
      return true;
    }

    // Try to detect Chrome installation
    return this.detectChromeInstallation();
  }

  /**
   * Check if current browser is Chrome
   */
  isChromeBrowser() {
    const userAgent = navigator.userAgent;
    return (
      userAgent.includes("Chrome") &&
      !userAgent.includes("Edge") &&
      !userAgent.includes("Edg") &&
      !userAgent.includes("Safari") &&
      !userAgent.includes("Firefox")
    );
  }

  /**
   * Detect Chrome installation using various methods
   */
  detectChromeInstallation() {
    // Method 1: Try to create a hidden iframe with chrome scheme
    try {
      const testFrame = document.createElement("iframe");
      testFrame.style.display = "none";
      testFrame.src = this.chromeScheme + "navigate";
      document.body.appendChild(testFrame);

      // If Chrome is installed, this should trigger
      setTimeout(() => {
        document.body.removeChild(testFrame);
      }, 100);

      return true; // Assume Chrome is available
    } catch (e) {
      return false;
    }
  }

  /**
   * Detect available external browsers and their schemes
   */
  getAvailableBrowsers() {
    const browsers = [];
    const userAgent = navigator.userAgent.toLowerCase();
    const platform = navigator.platform.toLowerCase();

    // Chrome
    browsers.push({
      name: "Chrome",
      scheme: "googlechrome://",
      fallbackScheme: "chrome://",
      priority: 1,
    });

    // Safari (iOS)
    if (platform.includes("iphone") || platform.includes("ipad")) {
      browsers.push({
        name: "Safari",
        scheme: "x-web-search://",
        fallbackScheme: "safari://",
        priority: 2,
      });
    }

    // Firefox
    browsers.push({
      name: "Firefox",
      scheme: "firefox://",
      fallbackScheme: "firefox://",
      priority: 3,
    });

    // Edge
    browsers.push({
      name: "Edge",
      scheme: "microsoft-edge://",
      fallbackScheme: "msedge://",
      priority: 4,
    });

    // Opera
    browsers.push({
      name: "Opera",
      scheme: "opera://",
      fallbackScheme: "opera://",
      priority: 5,
    });

    // Samsung Internet
    browsers.push({
      name: "Samsung Internet",
      scheme: "samsunginternet://",
      fallbackScheme: "samsunginternet://",
      priority: 6,
    });

    return browsers;
  }

  /**
   * Attempt to open URL in external browser with fallback
   */
  openInExternalBrowser() {
    const browsers = this.getAvailableBrowsers();

    // Try each browser in priority order
    for (const browser of browsers) {
      if (this.attemptBrowserOpen(browser)) {
        return browser.name;
      }
    }

    // If all browsers fail, use the default fallback
    this.handleFinalFallback();
    return "default";
  }

  /**
   * Attempt to open URL using a specific browser scheme
   */
  attemptBrowserOpen(browser) {
    try {
      // Create a temporary link element
      const link = document.createElement("a");
      link.href =
        browser.scheme + "navigate?url=" + encodeURIComponent(this.targetUrl);
      link.style.display = "none";

      // Add to DOM temporarily
      document.body.appendChild(link);

      // Trigger click
      link.click();

      // Clean up
      setTimeout(() => {
        document.body.removeChild(link);
      }, 100);

      console.log(`Attempting to open in ${browser.name}...`);
      return true;
    } catch (e) {
      console.log(`Failed to open in ${browser.name}:`, e);
      return false;
    }
  }

  /**
   * Attempt to open URL in Chrome
   */
  openInChrome() {
    // Only proceed if we're in an in-app browser
    if (!this.isInAppBrowser()) {
      console.log("Not in an in-app browser, opening normally");
      window.location.href = this.targetUrl;
      return false;
    }

    console.log(
      "Detected in-app browser, attempting to open in external browser..."
    );

    // If we're already in Chrome, just navigate
    if (this.isChromeBrowser()) {
      window.location.href = this.targetUrl;
      return true;
    }

    // Try to open in external browser with fallback
    const browserUsed = this.openInExternalBrowser();

    // Set a fallback timer in case no browser opens
    setTimeout(() => {
      this.handleFinalFallback();
    }, 3000);

    return browserUsed !== "default";
  }

  /**
   * Handle final fallback to default browser
   */
  handleFinalFallback() {
    console.log("No external browser detected, opening in default browser");

    // Try different methods to open in default browser
    try {
      // Method 1: window.open
      const newWindow = window.open(this.targetUrl, "_blank");

      // Method 2: If window.open fails, try location.href
      if (
        !newWindow ||
        newWindow.closed ||
        typeof newWindow.closed === "undefined"
      ) {
        window.location.href = this.targetUrl;
      }
    } catch (e) {
      console.error("Error in fallback:", e);
      // Last resort: direct navigation
      window.location.href = this.targetUrl;
    }
  }

  /**
   * Create a button that opens URL in external browser
   */
  createChromeButton(buttonText = "Open in External Browser") {
    const button = document.createElement("button");
    button.textContent = buttonText;
    button.style.cssText = `
      background-color: #4285f4;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 4px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      cursor: pointer;
      margin: 10px;
    `;

    button.addEventListener("click", () => {
      this.openInChrome();
    });

    return button;
  }

  /**
   * Create a complete UI similar to Firebase Dynamic Links
   */
  createChromeOpenerUI(title = "Open in External Browser?") {
    const container = document.createElement("div");
    container.style.cssText = `
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0 auto;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    const content = document.createElement("div");
    content.style.cssText = `
      text-align: center;
      max-width: 400px;
      padding: 20px;
    `;

    // Title
    const titleEl = document.createElement("h1");
    titleEl.textContent = title;
    titleEl.style.cssText = `
      font-size: 24px;
      margin-bottom: 20px;
      color: #333;
    `;

    // Browser icon (using emoji as fallback)
    const icon = document.createElement("div");
    icon.textContent = "🌐";
    icon.style.cssText = `
      font-size: 48px;
      margin-bottom: 20px;
    `;

    // Description
    const desc = document.createElement("p");
    desc.textContent =
      "Click the button below to open mongoltest.mn in your default external browser";
    desc.style.cssText = `
      color: #666;
      margin-bottom: 30px;
      line-height: 1.5;
    `;

    // Button
    const button = this.createChromeButton("OPEN IN EXTERNAL BROWSER");

    // Fallback link
    const fallbackLink = document.createElement("a");
    fallbackLink.href = this.targetUrl;
    fallbackLink.textContent = "Or open in current browser";
    fallbackLink.style.cssText = `
      display: block;
      margin-top: 15px;
      color: #4285f4;
      text-decoration: none;
      font-size: 14px;
    `;

    content.appendChild(icon);
    content.appendChild(titleEl);
    content.appendChild(desc);
    content.appendChild(button);
    content.appendChild(fallbackLink);
    container.appendChild(content);

    return container;
  }

  /**
   * Auto-initialize if in in-app browser
   */
  autoInit() {
    if (this.isInAppBrowser()) {
      console.log(
        "In-app browser detected, showing external browser opener UI"
      );
      const ui = this.createChromeOpenerUI(
        "Open mongoltest.mn in External Browser?"
      );
      document.body.appendChild(ui);
      return true;
    } else {
      console.log("Not in in-app browser, redirecting normally");
      window.location.href = this.targetUrl;
      return false;
    }
  }
}

// Auto-initialize when script loads
if (typeof window !== "undefined") {
  const opener = new ChromeOpener();

  // Auto-initialize after DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      opener.autoInit();
    });
  } else {
    opener.autoInit();
  }
}

// Export for use in other scripts
if (typeof module !== "undefined" && module.exports) {
  module.exports = ChromeOpener;
} else if (typeof window !== "undefined") {
  window.ChromeOpener = ChromeOpener;
}
