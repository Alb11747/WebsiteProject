# Better Auth

Better Auth is a comprehensive, framework-agnostic authentication library for TypeScript applications. It provides a complete authentication solution with built-in support for email/password authentication, social OAuth providers (Google, GitHub, Discord, etc.), passwordless authentication methods (magic links, OTP, passkeys), and multi-factor authentication. The library follows a plugin-based architecture that allows extending functionality through modular plugins for features like two-factor authentication, organizations, admin management, and more.

The core design philosophy centers on type safety, flexibility, and developer experience. Better Auth works with any database through its adapter system (supporting Prisma, Drizzle ORM, and built-in Kysely adapters for PostgreSQL, MySQL, SQLite, and MSSQL) and integrates seamlessly with popular frameworks including Next.js, Hono, Express, SvelteKit, and more. The library handles session management, CSRF protection, rate limiting, and provides both server-side APIs and reactive client-side hooks for building modern authentication flows.

## Server Configuration

### betterAuth - Initialize Authentication Instance

The `betterAuth` function creates and configures your authentication instance. It accepts configuration options for database connection, authentication methods, social providers, and plugins. This is the foundation of your auth setup.

```typescript
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const auth = betterAuth({
	// Database configuration
	database: prismaAdapter(prisma, {
		provider: 'postgresql' // or "mysql", "sqlite"
	}),

	// Base URL for OAuth callbacks
	baseURL: process.env.BETTER_AUTH_URL,

	// Enable email/password authentication
	emailAndPassword: {
		enabled: true,
		requireEmailVerification: true,
		sendResetPassword: async ({ user, url, token }) => {
			// Send password reset email
			await sendEmail({
				to: user.email,
				subject: 'Reset your password',
				html: `<a href="${url}">Reset Password</a>`
			});
		}
	},

	// Email verification
	emailVerification: {
		sendVerificationEmail: async ({ user, url, token }) => {
			await sendEmail({
				to: user.email,
				subject: 'Verify your email',
				html: `<a href="${url}">Verify Email</a>`
			});
		}
	},

	// Social OAuth providers
	socialProviders: {
		google: {
			clientId: process.env.GOOGLE_CLIENT_ID!,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET!
		},
		github: {
			clientId: process.env.GITHUB_CLIENT_ID!,
			clientSecret: process.env.GITHUB_CLIENT_SECRET!
		}
	},

	// Session configuration
	session: {
		expiresIn: 60 * 60 * 24 * 7, // 7 days
		updateAge: 60 * 60 * 24, // 1 day
		cookieCache: {
			enabled: true,
			maxAge: 5 * 60 // 5 minutes
		}
	},

	// Extend user schema with additional fields
	user: {
		additionalFields: {
			role: {
				type: 'string',
				required: false,
				defaultValue: 'user',
				input: false // Don't allow user to set during signup
			}
		}
	},

	// Plugins for extended functionality
	plugins: [
		// Add plugins here
	]
});

// Export type for client inference
export type Auth = typeof auth;
```

## Client Configuration

### createAuthClient - Initialize Client Instance

The `createAuthClient` function creates a reactive authentication client for frontend applications. It provides methods for authentication, session management, and integrates with framework-specific features like React hooks.

```typescript
import { createAuthClient } from 'better-auth/react'; // For React
// or: import { createAuthClient } from "better-auth/client"; // Framework-agnostic

export const authClient = createAuthClient({
	baseURL: 'http://localhost:3000', // Your API base URL

	// Optional: Custom fetch configuration
	fetchOptions: {
		onError: (error) => {
			console.error('Auth error:', error);
		}
	}
});

// Destructure commonly used methods
export const { signIn, signUp, signOut, useSession, getSession } = authClient;
```

## Email/Password Authentication

### signUp.email - Register New User

Creates a new user account with email and password. Returns the user object and session upon successful registration.

```typescript
// Client-side signup
const { data, error } = await authClient.signUp.email({
	email: 'user@example.com',
	password: 'securePassword123',
	name: 'John Doe',
	// Additional fields if configured
	image: 'https://example.com/avatar.jpg',
	callbackURL: '/dashboard' // Redirect after signup
});

if (error) {
	console.error('Signup failed:', error.message);
	// Handle errors: email already exists, weak password, etc.
} else {
	console.log('User created:', data.user);
	console.log('Session:', data.session);
}

// Server-side signup (in API routes or server actions)
const result = await auth.api.signUpEmail({
	body: {
		email: 'user@example.com',
		password: 'securePassword123',
		name: 'John Doe'
	}
});
```

### signIn.email - Authenticate User

Authenticates a user with email and password credentials. Creates a new session and sets authentication cookies.

```typescript
// Client-side sign in
const { data, error } = await authClient.signIn.email({
	email: 'user@example.com',
	password: 'securePassword123',
	callbackURL: '/dashboard', // Optional redirect
	rememberMe: true // Extended session duration
});

if (error) {
	switch (error.code) {
		case 'INVALID_EMAIL_OR_PASSWORD':
			console.error('Invalid credentials');
			break;
		case 'EMAIL_NOT_VERIFIED':
			console.error('Please verify your email first');
			break;
		case 'USER_BANNED':
			console.error('Account has been banned');
			break;
		default:
			console.error('Login failed:', error.message);
	}
} else {
	console.log('Logged in as:', data.user.name);
	window.location.href = '/dashboard';
}

// Server-side authentication
const session = await auth.api.signInEmail({
	body: {
		email: 'user@example.com',
		password: 'securePassword123'
	}
});
```

## Social OAuth Authentication

### signIn.social - OAuth Provider Sign In

Initiates OAuth authentication flow with a social provider. Redirects user to the provider's login page and handles the callback automatically.

```typescript
// Sign in with Google
await authClient.signIn.social({
  provider: "google",
  callbackURL: "/dashboard", // Where to redirect after auth
  errorCallbackURL: "/login?error=oauth_failed",
  newUserCallbackURL: "/onboarding", // For new users
});

// Sign in with GitHub
await authClient.signIn.social({
  provider: "github",
  callbackURL: "/dashboard"
});

// Sign in with Google using ID token (for mobile apps or custom flows)
const { data, error } = await authClient.signIn.social({
  provider: "google",
  idToken: {
    token: googleIdToken, // From Google Sign-In SDK
    accessToken: googleAccessToken
  }
});

// React component example
function LoginButtons() {
  const handleGoogleLogin = async () => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard"
    });
  };

  const handleGitHubLogin = async () => {
    await authClient.signIn.social({
      provider: "github",
      callbackURL: "/dashboard"
    });
  };

  return (
    <div>
      <button onClick={handleGoogleLogin}>Sign in with Google</button>
      <button onClick={handleGitHubLogin}>Sign in with GitHub</button>
    </div>
  );
}
```

## Session Management

### useSession - React Hook for Session State

A reactive hook that provides the current session state. Automatically updates when authentication state changes.

```typescript
import { authClient } from "@/lib/auth-client";

function ProfileComponent() {
  const {
    data: session,
    isPending,  // Loading state
    error       // Error state
  } = authClient.useSession();

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  if (!session) {
    return <div>Please sign in</div>;
  }

  return (
    <div>
      <h1>Welcome, {session.user.name}</h1>
      <p>Email: {session.user.email}</p>
      <p>Role: {session.user.role}</p>
      {session.user.image && (
        <img src={session.user.image} alt="Avatar" />
      )}
    </div>
  );
}
```

### getSession - Get Session on Server

Retrieves the current session on the server side. Use in API routes, server components, or middleware.

```typescript
// Next.js Server Component
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Welcome back, {session.user.name}!</p>
      <pre>{JSON.stringify(session, null, 2)}</pre>
    </div>
  );
}

// Next.js Server Action
async function protectedAction() {
  "use server";

  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // Perform authenticated action
  return { userId: session.user.id };
}

// Hono middleware
app.use("*", async (c, next) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers
  });

  if (!session) {
    c.set("user", null);
    c.set("session", null);
  } else {
    c.set("user", session.user);
    c.set("session", session.session);
  }

  await next();
});
```

### signOut - End User Session

Signs out the current user by invalidating their session and clearing authentication cookies.

```typescript
// Client-side sign out
await authClient.signOut({
  fetchOptions: {
    onSuccess: () => {
      window.location.href = "/login";
    }
  }
});

// Sign out with redirect
await authClient.signOut({
  callbackURL: "/login"
});

// Revoke all sessions for the user
await authClient.revokeOtherSessions();

// React component
function LogoutButton() {
  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
  };

  return <button onClick={handleLogout}>Sign Out</button>;
}
```

## Password Management

### forgetPassword - Request Password Reset

Initiates the password reset flow by sending a reset link to the user's email address.

```typescript
// Client-side password reset request
const { data, error } = await authClient.forgetPassword({
  email: "user@example.com",
  redirectTo: "/reset-password", // Where reset link points to
});

if (error) {
  console.error("Failed to send reset email:", error.message);
} else {
  console.log("Password reset email sent");
}

// React form example
function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await authClient.forgetPassword({
      email,
      redirectTo: "/reset-password"
    });

    if (!error) {
      setSent(true);
    }
  };

  if (sent) {
    return <p>Check your email for a reset link!</p>;
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
      />
      <button type="submit">Send Reset Link</button>
    </form>
  );
}
```

### resetPassword - Set New Password

Resets the user's password using a valid reset token from the email link.

```typescript
// Client-side password reset
const { data, error } = await authClient.resetPassword({
  newPassword: "newSecurePassword123",
  token: tokenFromEmailLink, // Extract from URL query params
});

if (error) {
  switch (error.code) {
    case "INVALID_TOKEN":
      console.error("Reset link is invalid or expired");
      break;
    default:
      console.error("Password reset failed:", error.message);
  }
} else {
  console.log("Password reset successful");
  window.location.href = "/login";
}

// React component for reset password page
function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords don't match");
      return;
    }

    const { error } = await authClient.resetPassword({
      newPassword: password,
      token: token!
    });

    if (!error) {
      router.push("/login?message=password_reset");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="New password"
      />
      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Confirm password"
      />
      <button type="submit">Reset Password</button>
    </form>
  );
}
```

### changePassword - Update Current Password

Allows authenticated users to change their password by providing their current password.

```typescript
// Client-side password change
const { data, error } = await authClient.changePassword({
  currentPassword: "oldPassword123",
  newPassword: "newSecurePassword456",
  revokeOtherSessions: true, // Log out other devices
});

if (error) {
  if (error.code === "INVALID_PASSWORD") {
    console.error("Current password is incorrect");
  } else {
    console.error("Password change failed:", error.message);
  }
} else {
  console.log("Password changed successfully");
}

// React settings component
function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true
    });

    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        placeholder="Current password"
      />
      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="New password"
      />
      <button type="submit">Update Password</button>
      {message && <p>{message}</p>}
    </form>
  );
}
```

## Magic Link Plugin

### signIn.magicLink - Passwordless Email Sign In

Sends a magic link to the user's email for passwordless authentication. The user clicks the link to authenticate without entering a password.

```typescript
// Server configuration
import { betterAuth } from "better-auth";
import { magicLink } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url, token }, ctx) => {
        await sendEmail({
          to: email,
          subject: "Sign in to Your App",
          html: `
            <h1>Magic Link Sign In</h1>
            <p>Click the link below to sign in:</p>
            <a href="${url}">Sign In</a>
            <p>This link expires in 5 minutes.</p>
          `
        });
      },
      expiresIn: 300, // 5 minutes (default)
    })
  ]
});

// Client configuration
import { createAuthClient } from "better-auth/client";
import { magicLinkClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [magicLinkClient()]
});

// Send magic link
const { data, error } = await authClient.signIn.magicLink({
  email: "user@example.com",
  callbackURL: "/dashboard",
  newUserCallbackURL: "/onboarding", // For first-time users
});

if (!error) {
  console.log("Magic link sent! Check your email.");
}

// React component
function MagicLinkForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    await authClient.signIn.magicLink({
      email,
      callbackURL: "/dashboard"
    });

    setSent(true);
  };

  if (sent) {
    return (
      <div>
        <h2>Check your email!</h2>
        <p>We sent a magic link to {email}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
      />
      <button type="submit">Send Magic Link</button>
    </form>
  );
}
```

## Email OTP Plugin

### signIn.emailOtp - Sign In with Email OTP

Authenticates users using a one-time password sent to their email. Useful for passwordless authentication flows.

```typescript
// Server configuration
import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';

export const auth = betterAuth({
	plugins: [
		emailOTP({
			async sendVerificationOTP({ email, otp, type }) {
				if (type === 'sign-in') {
					await sendEmail({
						to: email,
						subject: 'Your Sign In Code',
						html: `Your verification code is: <strong>${otp}</strong>`
					});
				} else if (type === 'email-verification') {
					await sendEmail({
						to: email,
						subject: 'Verify Your Email',
						html: `Your verification code is: <strong>${otp}</strong>`
					});
				} else if (type === 'forget-password') {
					await sendEmail({
						to: email,
						subject: 'Password Reset Code',
						html: `Your password reset code is: <strong>${otp}</strong>`
					});
				}
			},
			otpLength: 6,
			expiresIn: 300 // 5 minutes
		})
	]
});

// Client configuration
import { createAuthClient } from 'better-auth/client';
import { emailOTPClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
	plugins: [emailOTPClient()]
});

// Step 1: Send OTP
await authClient.emailOtp.sendVerificationOtp({
	email: 'user@example.com',
	type: 'sign-in'
});

// Step 2: Verify OTP and sign in
const { data, error } = await authClient.signIn.emailOtp({
	email: 'user@example.com',
	otp: '123456'
});

// Email verification flow
await authClient.emailOtp.sendVerificationOtp({
	email: 'user@example.com',
	type: 'email-verification'
});

await authClient.emailOtp.verifyEmail({
	email: 'user@example.com',
	otp: '123456'
});

// Password reset with OTP
await authClient.emailOtp.requestPasswordReset({
	email: 'user@example.com'
});

await authClient.emailOtp.resetPassword({
	email: 'user@example.com',
	otp: '123456',
	password: 'newSecurePassword'
});
```

## Two-Factor Authentication Plugin

### twoFactor - Enable 2FA for User Account

The two-factor authentication plugin adds TOTP-based 2FA support using authenticator apps like Google Authenticator or Authy.

```typescript
// Server configuration
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [
    twoFactor({
      issuer: "My App", // Shows in authenticator apps
      totpOptions: {
        period: 30, // OTP valid for 30 seconds
        digits: 6,
      }
    })
  ]
});

// Client configuration
import { createAuthClient } from "better-auth/client";
import { twoFactorClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [twoFactorClient()]
});

// Enable 2FA - Step 1: Generate TOTP secret
const { data: totpData, error } = await authClient.twoFactor.enable({
  password: "currentPassword" // Verify user identity
});

if (totpData) {
  console.log("TOTP URI:", totpData.totpURI); // Use for QR code
  console.log("Backup codes:", totpData.backupCodes); // Save these!
}

// Enable 2FA - Step 2: Verify with code from authenticator app
await authClient.twoFactor.verifyTotp({
  code: "123456" // Code from authenticator app
});

// Sign in with 2FA
const signInResult = await authClient.signIn.email({
  email: "user@example.com",
  password: "password"
});

if (signInResult.data?.twoFactorRedirect) {
  // User has 2FA enabled, need to verify
  const verifyResult = await authClient.twoFactor.verifyTotp({
    code: "123456" // Code from authenticator app
  });
}

// Use backup code if authenticator unavailable
await authClient.twoFactor.verifyBackupCode({
  code: "backup-code-here"
});

// Disable 2FA
await authClient.twoFactor.disable({
  password: "currentPassword"
});

// React 2FA Setup Component
function TwoFactorSetup() {
  const [totpUri, setTotpUri] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [verificationCode, setVerificationCode] = useState("");

  const enable2FA = async () => {
    const { data } = await authClient.twoFactor.enable({
      password: "userPassword"
    });

    if (data) {
      setTotpUri(data.totpURI);
      setBackupCodes(data.backupCodes);
    }
  };

  const verify2FA = async () => {
    await authClient.twoFactor.verifyTotp({
      code: verificationCode
    });
    alert("2FA enabled successfully!");
  };

  return (
    <div>
      {!totpUri ? (
        <button onClick={enable2FA}>Enable 2FA</button>
      ) : (
        <div>
          <QRCode value={totpUri} />
          <h3>Backup Codes (save these!):</h3>
          <ul>
            {backupCodes.map(code => <li key={code}>{code}</li>)}
          </ul>
          <input
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            placeholder="Enter code from app"
          />
          <button onClick={verify2FA}>Verify & Enable</button>
        </div>
      )}
    </div>
  );
}
```

## Passkey Plugin

### passkey - WebAuthn/FIDO2 Authentication

The passkey plugin enables passwordless authentication using biometrics, security keys, or platform authenticators through the WebAuthn standard.

```typescript
// Server configuration
import { betterAuth } from "better-auth";
import { passkey } from "@better-auth/passkey";

export const auth = betterAuth({
  plugins: [
    passkey({
      rpID: "localhost", // Your domain
      rpName: "My App",
      origin: "http://localhost:3000"
    })
  ]
});

// Client configuration
import { createAuthClient } from "better-auth/react";
import { passkeyClient } from "@better-auth/passkey/client";

export const authClient = createAuthClient({
  plugins: [passkeyClient()]
});

// Register a new passkey (user must be logged in)
const { data, error } = await authClient.passkey.addPasskey({
  name: "My MacBook", // Optional friendly name
});

if (error) {
  console.error("Failed to register passkey:", error.message);
} else {
  console.log("Passkey registered successfully");
}

// Sign in with passkey
await authClient.signIn.passkey({
  autoFill: true, // Enable browser autofill
  fetchOptions: {
    onSuccess: () => {
      window.location.href = "/dashboard";
    },
    onError: (context) => {
      console.error("Passkey auth failed:", context.error.message);
    }
  }
});

// List user's passkeys
const { data: passkeys } = await authClient.passkey.listUserPasskeys();
console.log("Registered passkeys:", passkeys);

// Delete a passkey
await authClient.passkey.deletePasskey({
  id: "passkey-id-here"
});

// React component with conditional UI (browser autofill)
function LoginWithPasskey() {
  useEffect(() => {
    // Check if conditional UI is supported
    if (PublicKeyCredential.isConditionalMediationAvailable &&
        PublicKeyCredential.isConditionalMediationAvailable()) {
      // Preload passkeys for autofill
      authClient.signIn.passkey({ autoFill: true });
    }
  }, []);

  return (
    <form>
      <input
        type="text"
        name="username"
        autoComplete="username webauthn"
        placeholder="Username"
      />
      <input
        type="password"
        name="password"
        autoComplete="current-password webauthn"
        placeholder="Password"
      />
      <button type="submit">Sign In</button>
    </form>
  );
}
```

## Phone Number Plugin

### phoneNumber - SMS OTP Authentication

Enables phone number-based authentication with SMS OTP verification.

```typescript
// Server configuration
import { betterAuth } from 'better-auth';
import { phoneNumber } from 'better-auth/plugins';

export const auth = betterAuth({
	plugins: [
		phoneNumber({
			sendOTP: async ({ phoneNumber, code }, ctx) => {
				// Send SMS via Twilio, AWS SNS, etc.
				await twilioClient.messages.create({
					body: `Your verification code is: ${code}`,
					to: phoneNumber,
					from: process.env.TWILIO_PHONE_NUMBER
				});
			},
			otpLength: 6,
			expiresIn: 300,
			signUpOnVerification: {
				getTempEmail: (phoneNumber) => `${phoneNumber}@temp.myapp.com`
			}
		})
	]
});

// Client configuration
import { createAuthClient } from 'better-auth/client';
import { phoneNumberClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
	plugins: [phoneNumberClient()]
});

// Send OTP to phone number
await authClient.phoneNumber.sendOtp({
	phoneNumber: '+1234567890'
});

// Verify phone number and create session
const { data, error } = await authClient.phoneNumber.verify({
	phoneNumber: '+1234567890',
	code: '123456'
});

// Update phone number for existing user
await authClient.phoneNumber.sendOtp({
	phoneNumber: '+1987654321' // New number
});

await authClient.phoneNumber.verify({
	phoneNumber: '+1987654321',
	code: '123456',
	updatePhoneNumber: true
});

// Password reset via phone
await authClient.phoneNumber.requestPasswordReset({
	phoneNumber: '+1234567890'
});

await authClient.phoneNumber.resetPassword({
	phoneNumber: '+1234567890',
	otp: '123456',
	newPassword: 'newSecurePassword'
});
```

## Username Plugin

### username - Username-Based Authentication

Adds username support to email/password authentication, allowing users to sign in with their username instead of email.

```typescript
// Server configuration
import { betterAuth } from 'better-auth';
import { username } from 'better-auth/plugins';

export const auth = betterAuth({
	emailAndPassword: {
		enabled: true
	},
	plugins: [
		username({
			minUsernameLength: 3,
			maxUsernameLength: 30,
			usernameValidator: (username) => {
				// Block reserved usernames
				const reserved = ['admin', 'root', 'system'];
				return !reserved.includes(username.toLowerCase());
			}
		})
	]
});

// Client configuration
import { createAuthClient } from 'better-auth/client';
import { usernameClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
	plugins: [usernameClient()]
});

// Sign up with username
await authClient.signUp.email({
	email: 'user@example.com',
	password: 'password123',
	name: 'John Doe',
	username: 'johndoe' // Username field added by plugin
});

// Sign in with username
const { data, error } = await authClient.signIn.username({
	username: 'johndoe',
	password: 'password123'
});

// Check if username is available
const { data: availability } = await authClient.isUsernameAvailable({
	username: 'newusername'
});

if (availability?.available) {
	console.log('Username is available!');
}

// Update username
await authClient.updateUser({
	username: 'newusername'
});
```

## Admin Plugin

### admin - User Administration

Provides administrative functions for user management including creating users, banning, impersonation, and role management.

```typescript
// Server configuration
import { betterAuth } from 'better-auth';
import { admin } from 'better-auth/plugins';

export const auth = betterAuth({
	plugins: [
		admin({
			defaultRole: 'user',
			adminRoles: ['admin', 'superadmin'],
			impersonationSessionDuration: 60 * 60 // 1 hour
		})
	]
});

// Client configuration
import { createAuthClient } from 'better-auth/client';
import { adminClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
	plugins: [adminClient()]
});

// Create user (admin only)
const { data: newUser } = await authClient.admin.createUser({
	email: 'newuser@example.com',
	password: 'temporaryPassword',
	name: 'New User',
	role: 'user'
});

// List users with pagination
const { data: userList } = await authClient.admin.listUsers({
	query: {
		limit: 10,
		offset: 0,
		sortBy: 'createdAt',
		sortDirection: 'desc',
		searchField: 'email',
		searchValue: '@example.com',
		searchOperator: 'contains'
	}
});

// Set user role
await authClient.admin.setRole({
	userId: 'user-id',
	role: 'admin'
});

// Ban user
await authClient.admin.banUser({
	userId: 'user-id',
	banReason: 'Violation of terms of service',
	banExpiresIn: 60 * 60 * 24 * 7 // 7 days
});

// Unban user
await authClient.admin.unbanUser({
	userId: 'user-id'
});

// Impersonate user (for debugging/support)
await authClient.admin.impersonateUser({
	userId: 'user-id'
});

// Stop impersonating
await authClient.admin.stopImpersonating();

// Revoke user sessions
await authClient.admin.revokeUserSessions({
	userId: 'user-id'
});

// Delete user
await authClient.admin.removeUser({
	userId: 'user-id'
});

// Check permissions
const hasPermission = await authClient.admin.hasPermission({
	permissions: {
		user: ['create', 'delete'],
		project: ['update']
	}
});
```

## Organization Plugin

### organization - Multi-Tenant Support

Enables multi-tenant functionality with organizations, teams, members, roles, and invitations.

```typescript
// Server configuration
import { betterAuth } from 'better-auth';
import { organization } from 'better-auth/plugins';

export const auth = betterAuth({
	plugins: [
		organization({
			allowUserToCreateOrganization: true,
			organizationLimit: 5,
			membershipLimit: 100,
			creatorRole: 'owner'
		})
	]
});

// Client configuration
import { createAuthClient } from 'better-auth/client';
import { organizationClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
	plugins: [organizationClient()]
});

// Create organization
const { data: org } = await authClient.organization.create({
	name: 'Acme Corp',
	slug: 'acme-corp',
	logo: 'https://example.com/logo.png'
});

// Get user's organizations
const { data: orgs } = await authClient.organization.list();

// Set active organization
await authClient.organization.setActive({
	organizationId: 'org-id'
});

// Invite member
await authClient.organization.inviteMember({
	email: 'newmember@example.com',
	role: 'member',
	organizationId: 'org-id'
});

// Accept invitation
await authClient.organization.acceptInvitation({
	invitationId: 'invitation-id'
});

// Update member role
await authClient.organization.updateMemberRole({
	memberId: 'member-id',
	role: 'admin'
});

// Remove member
await authClient.organization.removeMember({
	memberId: 'member-id'
});

// Get organization with members
const { data: fullOrg } = await authClient.organization.getFullOrganization({
	organizationId: 'org-id'
});

// Delete organization
await authClient.organization.delete({
	organizationId: 'org-id'
});

// Use active organization in session
const { data: session } = authClient.useSession();
console.log('Active org:', session?.session.activeOrganizationId);
```

## Database Adapters

### drizzleAdapter - Drizzle ORM Integration

Connects Better Auth to your database using Drizzle ORM.

```typescript
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './database';
import * as schema from './schema';

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: 'pg', // or "mysql", "sqlite"
		schema: {
			...schema,
			user: schema.users // Map if using different table names
		}
	}),
	experimental: {
		joins: true // Enable for better performance
	}
});

// Drizzle schema example (schema.ts)
import { pgTable, text, timestamp, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
	id: text('id').primaryKey(),
	email: text('email').notNull().unique(),
	emailVerified: boolean('email_verified').notNull().default(false),
	name: text('name'),
	image: text('image'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const sessions = pgTable('sessions', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => users.id),
	token: text('token').notNull().unique(),
	expiresAt: timestamp('expires_at').notNull(),
	ipAddress: text('ip_address'),
	userAgent: text('user_agent'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});

export const accounts = pgTable('accounts', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => users.id),
	accountId: text('account_id').notNull(),
	providerId: text('provider_id').notNull(),
	accessToken: text('access_token'),
	refreshToken: text('refresh_token'),
	accessTokenExpiresAt: timestamp('access_token_expires_at'),
	refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
	scope: text('scope'),
	idToken: text('id_token'),
	password: text('password'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow()
});
```

### prismaAdapter - Prisma ORM Integration

Connects Better Auth to your database using Prisma ORM.

```typescript
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const auth = betterAuth({
	database: prismaAdapter(prisma, {
		provider: 'postgresql' // or "mysql", "sqlite"
	}),
	experimental: {
		joins: true
	}
});

// Prisma schema example (schema.prisma)
// model User {
//   id            String    @id @default(cuid())
//   email         String    @unique
//   emailVerified Boolean   @default(false)
//   name          String?
//   image         String?
//   createdAt     DateTime  @default(now())
//   updatedAt     DateTime  @updatedAt
//   sessions      Session[]
//   accounts      Account[]
// }
//
// model Session {
//   id        String   @id @default(cuid())
//   userId    String
//   token     String   @unique
//   expiresAt DateTime
//   ipAddress String?
//   userAgent String?
//   createdAt DateTime @default(now())
//   updatedAt DateTime @updatedAt
//   user      User     @relation(fields: [userId], references: [id])
// }
//
// model Account {
//   id                    String    @id @default(cuid())
//   userId                String
//   accountId             String
//   providerId            String
//   accessToken           String?
//   refreshToken          String?
//   accessTokenExpiresAt  DateTime?
//   refreshTokenExpiresAt DateTime?
//   scope                 String?
//   idToken               String?
//   password              String?
//   createdAt             DateTime  @default(now())
//   updatedAt             DateTime  @updatedAt
//   user                  User      @relation(fields: [userId], references: [id])
// }
```

## Framework Integration

### Next.js Integration

Complete Next.js integration with App Router, API routes, middleware, and server components.

```typescript
// lib/auth.ts - Server configuration
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  // ... your config
  plugins: [
    nextCookies() // Enable cookies in server actions
  ]
});

// app/api/auth/[...all]/route.ts - API route handler
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);

// lib/auth-client.ts - Client configuration
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

// middleware.ts - Route protection
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/settings/:path*"]
};

// app/dashboard/page.tsx - Protected server component
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    redirect("/login");
  }

  return <h1>Welcome, {session.user.name}!</h1>;
}

// Server action example
async function updateProfile(formData: FormData) {
  "use server";

  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  await auth.api.updateUser({
    body: {
      name: formData.get("name") as string
    },
    headers: await headers()
  });
}
```

### Hono Integration

Hono integration for edge computing and serverless deployments.

```typescript
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import { betterAuth } from 'better-auth';

// Auth configuration
export const auth = betterAuth({
	// ... your config
});

// Hono app with type-safe context
const app = new Hono<{
	Variables: {
		user: typeof auth.$Infer.Session.user | null;
		session: typeof auth.$Infer.Session.session | null;
	};
}>();

// CORS configuration
app.use(
	'/api/auth/*',
	cors({
		origin: 'http://localhost:3000',
		allowHeaders: ['Content-Type', 'Authorization'],
		allowMethods: ['POST', 'GET', 'OPTIONS'],
		credentials: true
	})
);

// Auth middleware
app.use('*', async (c, next) => {
	const session = await auth.api.getSession({
		headers: c.req.raw.headers
	});

	c.set('user', session?.user ?? null);
	c.set('session', session?.session ?? null);

	await next();
});

// Mount auth handler
app.on(['POST', 'GET'], '/api/auth/*', (c) => {
	return auth.handler(c.req.raw);
});

// Protected route example
app.get('/api/profile', (c) => {
	const user = c.get('user');

	if (!user) {
		return c.json({ error: 'Unauthorized' }, 401);
	}

	return c.json({ user });
});

serve(app, { port: 3000 });
```

## Hooks

### hooks - Customize Auth Behavior

Hooks allow you to intercept and modify authentication behavior at various points in the lifecycle.

```typescript
import { betterAuth } from 'better-auth';
import { createAuthMiddleware, APIError } from 'better-auth/api';

export const auth = betterAuth({
	hooks: {
		// Before hooks run before endpoint execution
		before: createAuthMiddleware(async (ctx) => {
			// Restrict signup to specific email domains
			if (ctx.path === '/sign-up/email') {
				if (!ctx.body?.email.endsWith('@company.com')) {
					throw new APIError('BAD_REQUEST', {
						message: 'Only @company.com emails are allowed'
					});
				}
			}

			// Modify request context
			if (ctx.path === '/sign-up/email') {
				return {
					context: {
						...ctx,
						body: {
							...ctx.body,
							role: 'user' // Force role
						}
					}
				};
			}
		}),

		// After hooks run after endpoint execution
		after: createAuthMiddleware(async (ctx) => {
			// Send notification on new signup
			if (ctx.path.startsWith('/sign-up')) {
				const newSession = ctx.context.newSession;

				if (newSession) {
					await sendSlackNotification({
						text: `New user signed up: ${newSession.user.email}`
					});
				}
			}

			// Custom logging
			console.log(`Auth request: ${ctx.path} - ${ctx.request?.method}`);
		})
	},

	// Database hooks for data operations
	databaseHooks: {
		user: {
			create: {
				before: async (user, ctx) => {
					// Modify user before creation
					return {
						data: {
							...user,
							createdVia: 'web'
						}
					};
				},
				after: async (user) => {
					// Post-creation actions
					await createStripeCustomer(user);
					await sendWelcomeEmail(user.email);
				}
			},
			update: {
				before: async (data, ctx) => {
					// Log who's updating
					if (ctx.context.session) {
						console.log(`User update by: ${ctx.context.session.userId}`);
					}
					return { data };
				}
			},
			delete: {
				before: async (user, ctx) => {
					// Prevent admin deletion
					if (user.role === 'admin') {
						return false; // Abort deletion
					}
					return true;
				},
				after: async (user) => {
					await deleteStripeCustomer(user.stripeCustomerId);
				}
			}
		},
		session: {
			create: {
				after: async (session) => {
					await logLoginEvent(session.userId);
				}
			}
		}
	}
});
```

## CLI Commands

### Database Management

Better Auth CLI provides commands for managing database schemas and migrations.

```bash
# Generate schema for your ORM (Prisma, Drizzle, or raw SQL)
npx @better-auth/cli generate

# Run migrations (built-in Kysely adapter only)
npx @better-auth/cli migrate

# Generate with specific output
npx @better-auth/cli generate --output ./prisma/schema.prisma

# Programmatic migrations for serverless environments
import { getMigrations } from "better-auth/db/migration";

const { toBeCreated, toBeAdded, runMigrations, compileMigrations } =
  await getMigrations(authConfig);

// Check what needs to be migrated
console.log("Tables to create:", toBeCreated);
console.log("Fields to add:", toBeAdded);

// Run migrations
await runMigrations();

// Or get SQL to run manually
const sql = await compileMigrations();
```

## Summary

Better Auth provides a comprehensive, type-safe authentication solution that scales from simple email/password flows to complex multi-tenant applications with OAuth, MFA, and role-based access control. The framework-agnostic design means you can use it with any JavaScript/TypeScript backend (Next.js, Hono, Express, etc.) while the plugin architecture allows you to add only the features you need - from passkeys and phone authentication to organizations and admin dashboards.

The primary integration pattern involves creating a server-side auth instance with `betterAuth()`, mounting it to your API routes, and using `createAuthClient()` on the frontend for reactive authentication state. Database flexibility is achieved through adapters for Prisma, Drizzle, or direct database connections. For production applications, Better Auth handles session management, CSRF protection, rate limiting, and secure cookie handling automatically while providing hooks and database hooks for customization. The CLI tool simplifies schema generation and migrations, making it easy to keep your database in sync as you add new plugins and features.
