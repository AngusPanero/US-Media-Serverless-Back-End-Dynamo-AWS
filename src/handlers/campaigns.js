const { randomUUID } = require("crypto"); // ✔ UUID nativo compatible con Node 20.x
const { PutCommand, ScanCommand, GetCommand, UpdateCommand, DeleteCommand } = require("@aws-sdk/lib-dynamodb"); // crud

const { docClient } = require("../lib/dynamodb");
const { validateCampaignInput } = require("../validation/campaignSchema");

const TABLE_NAME = process.env.CAMPAIGNS_TABLE;

const response = (statusCode, body) => ({ //responses parametrizadas
    statusCode,
    headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
    },
    body: body !== null ? JSON.stringify(body) : null,
    });

    const calculateMargin = (budget, units) => {
    if (!units) return 0;
    return budget / units;
};

module.exports.createCampaign = async (event) => {
    try {
        const body = JSON.parse(event.body || "{}");

        const { valid, errors } = validateCampaignInput(body);
        if (!valid) return response(400, { errors });

        const now = new Date().toISOString();
        const campaignId = randomUUID(); 
        const item = {
        campaignId,
        name: body.name,
        client: body.client,
        platform: body.platform,
        budget: body.budget,
        units: body.units,
        margin: calculateMargin(body.budget, body.units),
        status: body.status || "ACTIVE",
        startDate: body.startDate || null,
        endDate: body.endDate || null,
        createdAt: now,
        updatedAt: now,
        };

        await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
        return response(201, item);
    } catch (e) {
        console.log(e);
        return response(500, { message: "Internal error" });
    }
};

module.exports.listCampaigns = async () => {
    try {
        const result = await docClient.send(new ScanCommand({ TableName: TABLE_NAME }));
        return response(200, result.Items || []);
    } catch (e) {
        console.log(e);
        return response(500, { message: "Internal error" });
    }
};

module.exports.getCampaign = async (event) => {
    try {
        const { id } = event.pathParameters;

        const result = await docClient.send(
        new GetCommand({ TableName: TABLE_NAME, Key: { campaignId: id } })
        );

        if (!result.Item) return response(404, { message: "Not found" });

        return response(200, result.Item);
    } catch (e) {
        console.log(e);
        return response(500, { message: "Internal error" });
    }
};

module.exports.updateCampaign = async (event) => {
    try {
        const { id } = event.pathParameters;
        const body = JSON.parse(event.body || "{}");

        const now = new Date().toISOString();

        const params = {
        TableName: TABLE_NAME,
        Key: { campaignId: id },
        UpdateExpression: `
            set 
            #n = :name,
            client = :client,
            platform = :platform,
            budget = :budget,
            units = :units,
            margin = :margin,
            #st = :status,
            updatedAt = :updated
        `,
        ExpressionAttributeNames: {
            "#n": "name",
            "#st": "status",
        },
        ExpressionAttributeValues: {
            ":name": body.name,
            ":client": body.client,
            ":platform": body.platform,
            ":budget": body.budget,
            ":units": body.units,
            ":margin": calculateMargin(body.budget, body.units),
            ":status": body.status || "ACTIVE",
            ":updated": now,
        },
        ReturnValues: "ALL_NEW",
    };

    const result = await docClient.send(new UpdateCommand(params));
    return response(200, result.Attributes);
    } catch (e) {
        console.log(e);
        return response(500, { message: "Internal error" });
    }
};

module.exports.deleteCampaign = async (event) => {
    try {
        const { id } = event.pathParameters;

        await docClient.send(
        new DeleteCommand({ TableName: TABLE_NAME, Key: { campaignId: id } })
        );

        return response(204, null);
    } catch (e) {
        console.log(e);
        return response(500, { message: "Internal error" });
    }
};
