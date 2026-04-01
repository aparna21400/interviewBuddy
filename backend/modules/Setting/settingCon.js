import db from '../../config/mysql.js';
import admin from '../../config/firebase.js';

export const getNotify = async (req, res) => {
    const user_id = req.user.id;
    try {
        const [[user]] = await db.query(
            'SELECT notif_reminders, notif_requests, notif_ratings FROM users WHERE id = ?',
            [user_id]
        );
        if (!user) {
            return res.status(404).json({ error: 'user not found' });
        }
        res.status(200).json({
            success: true,
            data: {
                reminders: Boolean(user.notify_reminders),
                requests: Boolean(user.notify_requests),
                ratings: Boolean(user.notif_ratings),
            },
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch notification preferences' });
    }
};
export const updateNotify = async (req, res) => {
    const user_id = req.user.id;
    const { reminders, requests, ratings } = req.body;

    if (reminders === undefined && requests === undefined && ratings === undefined) {
        return res.status(400).json({ error: 'No fields provided' });
    }
    try {
        const fields = [];
        const values = [];
        if (reminders !== undefined) {
            fields.push('notif_reminders = ?');
            values.push(reminders ? 1 : 0);
        }
        if (reminders !== undefined) {
            fields.push('notif_reminders = ?');
            values.push(requests ? 1 : 0);
        } if (reminders !== undefined) {
            fields.push('notif_reminders = ?');
            values.push(ratings ? 1 : 0);
        }
        values.push(user_id);
        await db.query(`UPDATES users SET ${fields.join(',')} WHERE id =?`,
            values);
        res.status(200).json({ success: true, message: 'Notification preferences updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch notification preferences' });
    }
};
export const getPreferences = async (req, res) => {
    const user_id = req.user.id;
    const { timezone, language, duration } = req.body;
    const VALID_TIMEZONE = ['pacific TIme (PST)', 'India Standard Time(IST)', 'Greenwich Mean TIme (GMT)'];
    const VAILD_LANGUAGES = ['English', 'Hindi', 'Spanish'];
    const VAlID_DURATIONS = ['30 minutes', '45 minutes', '60 minutes'];

    if (timezone && !VALID_TIMEZONE.includes(timezone)) {
        return res.status(400).json({ error: 'Invalid timeZone' });
    }
    if (timezone && !VAILD_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: 'Invalid language' });
    }
    if (timezone && !VAlID_DURATIONS.includes(duration)) {
        return res.status(400).json({ error: 'Invalid durations' });
    }
    if (timezone && !language && !duration) {
        return res.status(400).json({ error: 'No fields provided' });
    }
    try {
        const fields = [];
        const values = [];
        if (timezone) {
            fields.push('timezone =?');
            values.push(timezone);
        }
        if (language) {
            fields.push('language =?')
            values.push(language);
        }
        if (duration) {
            fields.push('session_duration =?')
            values.push(duration);
        }
        values.push(user_id);
        await db.query(
            `update users SET ${fields.join(',')} WHERE id = ?`,
            values
        );
        res.status(200).json({ success: true, message: 'Preferences updated' });

    } catch (error) {
        res.status(500).json({ error: 'Failed to update preferences' });
    }
};
export const deactivateAccount = async (req, res) => {
    const user_id = req.user.id;
    try {
        const [[user]] = await db.query(
            'SELECT firebase_uid FROM users WHERE id =?',
            [user_id]
        );
        if (!user) {
            return res.status(404).json({ error: 'user not found' });
        }

        await admin.auth().updateUser(user.firebase_uid, { disabled: true });

        await db.query('UPDATE users SET is_active = 0, deactivated_at = NOW() WHERE id = ?', [user_id]);
        res.status(200).json({ success: true, message: 'Account deactivated. Contact support to reactivate.' });

    } catch (error) {
        res.status(500).json({ error: 'Failed to deactivate account' });
    }
};
export const deleteAccount = async (req, res) => {

    const user_id = req.user.id;
    const { confrimPhrase } = req.body;

    if (confrimPhrase !== 'DELETE') {
        return res.status(400).json({ error: 'You must type DELETE to confirm permanent deletion' });

    }
    try {
        const [[user]] = await db.query(
            'SELECT firebase_uid FROM users WHERE id =?',
            [user_id]
        );

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        await admin.auth().deleteUser(user.firebase_uid);
        await db.query('DELETE FROM users WHERE id =?', [user_id]);
        res.status(200).json({
            success: true,
            error: 'YOUR ACCOUNT DATA PERMANENTLY DELETED'
        });
    } catch (error) {
        res.status(500).json({ error: 'failed to delete account' });
    }
};