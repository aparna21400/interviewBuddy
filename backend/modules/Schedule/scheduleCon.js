import schedule from "../../Shared/services/schedule.js";
export const Schedule = async (req, res) => {
    try {
        await schedule();
        return res.status(200).json({
            success: true,
            message: "interview schedul created successfully"
        });
    } catch (error) {
        console.error("schedule generation error:", error.message, error);
        return res.status(500).json({
            success: false,
            message: "Scheduling Failed! "
        });

    }
};