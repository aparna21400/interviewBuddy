export const validateEmail = (email) => {
    const Email_Reg = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/;
    return Email_Reg.test(email);
};

export const validateLevel = (level)=>{
    const Allowed_levels = ['beginner','intermediate','advanced'];
    return Allowed_levels.includes(level);
};