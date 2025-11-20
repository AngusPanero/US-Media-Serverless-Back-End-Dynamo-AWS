function validateCampaignInput(body) {
    const errors = [];

    if (!body.name || typeof body.name !== "string")
        errors.push("name is required and must be a string");

    if (!body.client || typeof body.client !== "string")
        errors.push("client is required and must be a string");

    if (!body.platform || typeof body.platform !== "string")
        errors.push("platform is required and must be a string");

    if (typeof body.budget !== "number" || body.budget <= 0)
        errors.push("budget must be a positive number");

    if (!Number.isInteger(body.units) || body.units <= 0)
        errors.push("units must be a positive integer");

    return {
        valid: errors.length === 0,
        errors,
    };
}

module.exports = { validateCampaignInput };