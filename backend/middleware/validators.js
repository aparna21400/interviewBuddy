import db from "../config/mysql.js";
import {isValid, isFuture} from "date-fns";

export const validateEmail = (email) => {
    const Email_Reg = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/;
    return Email_Reg.test(email);
};

export const validateLevel = (level) => {
    const Allowed_levels = ['beginner', 'intermediate', 'advanced'];
    return Allowed_levels.includes(level);
};

export const validateSkillId = async (skillId) => {
    try {
        const query = "SELECT id FROM skills WHERE id = ? LIMIT 1";
        const [rows] = await db.execute(query, [skillId]);

        //   if skills does not exist
        if (rows.length === 0) {
            return false;
        }
        return true;
    } catch (error) {
        console.error("Error validating skill ID:", error);
        throw error;
    }
};

// Ensure future date 
export const validateDateTime = async (dateTime) => {

    const date = new Date(dateTime);

    if(!isValid(date)){
        return{valid:false, message: "Invalid date format"};
    }
    if(!isFuture(date)){
        return {valid : false, message:"Date must be in the future"};
    }
    return {valid : true};
};