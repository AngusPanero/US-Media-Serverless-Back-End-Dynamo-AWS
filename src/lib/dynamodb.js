const { DynamoDBClient } = require("@aws-sdk/client-dynamodb"); // viene de aws configure
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({}); // importo cliente
const docClient = DynamoDBDocumentClient.from(client); // simplifico JSON

module.exports = { docClient };