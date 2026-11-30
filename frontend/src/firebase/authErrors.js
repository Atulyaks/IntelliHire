
export function getAuthErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use":
      "This email is already registered. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password is too weak. Use at least 6 characters.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/user-disabled":
      "This account has been disabled.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in popup.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection."
  };

  return messages[error.code] || error.message || "Authentication failed.";
}
