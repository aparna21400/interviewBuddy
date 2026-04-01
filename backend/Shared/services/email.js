// Add password validation
export const validatePassword = (password) => {
    const minLength = 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (password.length < minLength) {
        return "Password must be at least 8 characters";
    }
    if (!hasUppercase || !hasLowercase || !hasNumber) {
        return "Password must contain uppercase, lowercase, and numbers";
    }
    return null;
};