# GDPR Cookie Consent Implementation

This implementation provides a complete GDPR-compliant cookie consent system for the Bellagent application.

## Features

✅ **GDPR Compliant**

- Granular consent for different cookie categories
- Prior consent required for non-essential cookies
- Equal visibility for Accept/Reject options
- Proof of consent with timestamps and IDs
- Ability to withdraw consent

✅ **Cookie Categories**

- **Necessary**: Essential cookies (always enabled)
- **Analytics**: Performance tracking and analytics
- **Marketing**: Advertising and conversion tracking
- **Preferences**: User settings and customization

✅ **Technical Features**

- Automatic consent expiry (365 days)
- Persistent storage in localStorage
- Custom events for external integrations
- Automatic script loading/unloading
- Cookie cleanup when consent withdrawn

## Usage

### Basic Setup (Already Implemented)

The cookie consent system is automatically integrated into the app through:

1. `CookieConsentProvider` in the app providers
2. `CookieConsent` component in App.tsx
3. Cookie preferences link in the footer

### Using in Components

```tsx
import { useCookieConsent } from "@/contexts/CookieConsentContext";

function MyComponent() {
	const { consentState, openPreferences, resetConsent } = useCookieConsent();

	if (consentState.hasConsented && consentState.preferences.analytics) {
		// Analytics tracking is allowed
	}
}
```

### Tracking Events

```tsx
import { useCookieTracking } from "@/hooks/useCookieTracking";

function MyComponent() {
	const { trackEvent, trackConversion, canTrackAnalytics } = useCookieTracking();

	const handleButtonClick = () => {
		if (canTrackAnalytics) {
			trackEvent("button_clicked", { button_id: "subscribe" });
		}
	};
}
```

### Manual Script Management

```tsx
import { CookieManager } from "@/utils/cookieUtils";

// Initialize all tracking based on preferences
CookieManager.initializeAll(preferences);

// Track specific events
CookieManager.trackEvent("purchase", { value: 99.99 });
CookieManager.trackConversion("Purchase", { value: 99.99 });
```

## Environment Variables

Add these to your `.env` file:

```bash
REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX
REACT_APP_FB_PIXEL_ID=1234567890
REACT_APP_GA_CONVERSION_ID=AW-XXXXXXXXX
```

## Legal Compliance

This implementation follows GDPR requirements:

1. **Informed Consent**: Clear description of cookie usage
2. **Granular Control**: Users can choose specific categories
3. **Prior Consent**: No tracking scripts load until consent given
4. **Equal Choice**: Reject options are equally prominent
5. **Withdrawal**: Users can change preferences anytime
6. **Proof**: Consent decisions are logged with timestamps

## Customization

### Adding New Cookie Categories

1. Update `CookieCategory` type in `cookieConsentTypes.ts`
2. Add to `CookiePreferences` interface
3. Update `cookieDetails` in `CookiePreferencesModal.tsx`
4. Add handling in `CookieManager`

### Styling

The components use Tailwind CSS and Material-UI. Customize:

- Colors: Update the button classes in components
- Layout: Modify the responsive classes
- Animations: Adjust the Slide transitions

### Custom Tracking Scripts

Add new tracking services in `CookieManager`:

```tsx
private static loadCustomScript(): void {
  // Your custom tracking script loading logic
}
```

## Testing

Test the implementation:

1. Open browser dev tools
2. Clear all site data
3. Refresh the page
4. Verify banner appears
5. Test all button combinations
6. Check localStorage for consent data
7. Verify scripts load/unload correctly
8. Test consent expiry by manipulating stored date
