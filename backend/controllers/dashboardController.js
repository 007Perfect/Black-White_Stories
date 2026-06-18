const dashboardService = require('../services/dashboardService');

exports.getStats = async (req, res, next) => {
    try {
        const stats = await dashboardService.getStats();
        res.json(stats);
    } catch (err) {
        next(err);
    }
};
