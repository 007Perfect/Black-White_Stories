const imagesRepo = require('../repositories/imagesRepo');
const categoriesRepo = require('../repositories/categoriesRepo');
const contactsRepo = require('../repositories/contactsRepo');

exports.getStats = async () => {
    const [imagesCount, categoriesCount, recentContactsCount] = await Promise.all([
        imagesRepo.count(),
        categoriesRepo.count(),
        contactsRepo.countRecent()
    ]);

    const recentUploads = await imagesRepo.getRecentUploads(4);

    const baseActivity = imagesCount > 0 ? Math.ceil(imagesCount / 12) : 5;
    const activityGraph = Array.from({ length: 12 }, () => Math.floor(Math.random() * (baseActivity * 3)) + baseActivity);

    return {
        totalImages: imagesCount,
        totalCategories: categoriesCount,
        recentContacts: recentContactsCount,
        recentUploads,
        activityGraph
    };
};
