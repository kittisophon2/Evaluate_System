import fs from 'fs';

let script = fs.readFileSync('generate_postman.js', 'utf8');

// Add to empty headers
script = script.replace(/auth: \{ type: "bearer", bearer: \[\{ key: "token", value: "\{\{jwt_token\}\}", type: "string" \}\] \},\n(\s*)method: "(.*?)",\n(\s*)header: \[\],/g,
    `auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },\n$1method: "$2",\n$3header: [{ key: "Authorization", value: "Bearer {{jwt_token}}" }],`);

// Add to Content-Type headers
script = script.replace(/auth: \{ type: "bearer", bearer: \[\{ key: "token", value: "\{\{jwt_token\}\}", type: "string" \}\] \},\n(\s*)method: "(.*?)",\n(\s*)header: \[\{ key: "Content-Type", value: "application\/json" \}\],/g,
    `auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },\n$1method: "$2",\n$3header: [{ key: "Authorization", value: "Bearer {{jwt_token}}" }, { key: "Content-Type", value: "application/json" }],`);

fs.writeFileSync('generate_postman.js', script);
console.log("Updated generate_postman.js headers.");
