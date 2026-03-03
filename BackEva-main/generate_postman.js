import fs from 'fs';

const collection = {
    info: {
        name: "Performance Evaluation System API",
        description: "API requests for the Performance Evaluation System covering Auth, Admin, Evaluator, Evaluatee (Me), and Reports modules.",
        schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    variable: [
        { key: "base_url", value: "http://localhost:4000", type: "string" }
    ],
    item: [
        {
            name: "Auth",
            item: [
                {
                    name: "Register",
                    request: {
                        method: "POST",
                        header: [{ key: "Content-Type", value: "application/json" }],
                        body: { mode: "raw", raw: JSON.stringify({ email: "eval2@example.com", password: "Password123", name: "System Evaluator", role: "EVALUATOR", departmentId: "" }, null, 2) },
                        url: { raw: "{{base_url}}/auth/register", host: ["{{base_url}}"], path: ["auth", "register"] }
                    }
                },
                {
                    name: "Login",
                    event: [
                        {
                            listen: "test",
                            script: {
                                exec: [
                                    "var jsonData = pm.response.json();",
                                    "if(jsonData.token) {",
                                    "    pm.environment.set(\"jwt_token\", jsonData.token);",
                                    "}"
                                ],
                                type: "text/javascript"
                            }
                        }
                    ],
                    request: {
                        method: "POST",
                        header: [{ key: "Content-Type", value: "application/json" }],
                        body: { mode: "raw", raw: JSON.stringify({ email: "admin@example.com", password: "Admin-123" }, null, 2) },
                        url: { raw: "{{base_url}}/auth/login", host: ["{{base_url}}"], path: ["auth", "login"] }
                    }
                },
                {
                    name: "Get Current User (Me)",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/auth/me", host: ["{{base_url}}"], path: ["auth", "me"] }
                    }
                }
            ]
        },
        {
            name: "Admin",
            item: [
                {
                    name: "Users",
                    item: [
                        {
                            name: "List Users",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "GET",
                                header: [],
                                url: { raw: "{{base_url}}/admin/users?role=EVALUATOR", host: ["{{base_url}}"], path: ["admin", "users"], query: [{ key: "role", value: "EVALUATOR" }] }
                            }
                        },
                        {
                            name: "Create User",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "POST",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ name: "New Evaluator", email: "eval@test.com", password: "Pass123!", role: "EVALUATOR", departmentId: "" }, null, 2) },
                                url: { raw: "{{base_url}}/admin/users", host: ["{{base_url}}"], path: ["admin", "users"] }
                            }
                        },
                        {
                            name: "Update User",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "PATCH",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ name: "Updated Name" }, null, 2) },
                                url: { raw: "{{base_url}}/admin/users/{{userId}}", host: ["{{base_url}}"], path: ["admin", "users", "{{userId}}"] }
                            }
                        },
                        {
                            name: "Delete User",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "DELETE",
                                header: [],
                                url: { raw: "{{base_url}}/admin/users/{{userId}}", host: ["{{base_url}}"], path: ["admin", "users", "{{userId}}"] }
                            }
                        }
                    ]
                },
                {
                    name: "Topics & Indicators",
                    item: [
                        {
                            name: "List Topics",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "GET",
                                header: [],
                                url: { raw: "{{base_url}}/admin/topics", host: ["{{base_url}}"], path: ["admin", "topics"] }
                            }
                        },
                        {
                            name: "Create Topic",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "POST",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ name: "Core Competency", evaluationId: "{{evaluationId}}" }, null, 2) },
                                url: { raw: "{{base_url}}/admin/topics", host: ["{{base_url}}"], path: ["admin", "topics"] }
                            }
                        },
                        {
                            name: "Delete Topic",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "DELETE",
                                header: [],
                                url: { raw: "{{base_url}}/admin/topics/{{topicId}}", host: ["{{base_url}}"], path: ["admin", "topics", "{{topicId}}"] }
                            }
                        },
                        {
                            name: "Create Indicator",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "POST",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ name: "Communication Skills", type: "SCALE_1_4", weight: 30, requireEvidence: true }, null, 2) },
                                url: { raw: "{{base_url}}/admin/topics/{{topicId}}/indicators", host: ["{{base_url}}"], path: ["admin", "topics", "{{topicId}}", "indicators"] }
                            }
                        },
                        {
                            name: "Update Indicator",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "PATCH",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ weight: 50 }, null, 2) },
                                url: { raw: "{{base_url}}/admin/topics/{{topicId}}/indicators/{{indicatorId}}", host: ["{{base_url}}"], path: ["admin", "topics", "{{topicId}}", "indicators", "{{indicatorId}}"] }
                            }
                        },
                        {
                            name: "Delete Indicator",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "DELETE",
                                header: [],
                                url: { raw: "{{base_url}}/admin/topics/{{topicId}}/indicators/{{indicatorId}}", host: ["{{base_url}}"], path: ["admin", "topics", "{{topicId}}", "indicators", "{{indicatorId}}"] }
                            }
                        }
                    ]
                },
                {
                    name: "Evaluation Periods",
                    item: [
                        {
                            name: "List Periods",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "GET",
                                header: [],
                                url: { raw: "{{base_url}}/admin/periods", host: ["{{base_url}}"], path: ["admin", "periods"] }
                            }
                        },
                        {
                            name: "Create Period",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "POST",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ name: "Q1 Performance Review", startAt: "2024-01-01T00:00:00.000Z", endAt: "2024-03-31T23:59:59.000Z" }, null, 2) },
                                url: { raw: "{{base_url}}/admin/periods", host: ["{{base_url}}"], path: ["admin", "periods"] }
                            }
                        },
                        {
                            name: "Update Period",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "PATCH",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ status: "OPEN" }, null, 2) },
                                url: { raw: "{{base_url}}/admin/periods/{{periodId}}", host: ["{{base_url}}"], path: ["admin", "periods", "{{periodId}}"] }
                            }
                        }
                    ]
                },
                {
                    name: "Assignments",
                    item: [
                        {
                            name: "List Assignments",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "GET",
                                header: [],
                                url: { raw: "{{base_url}}/admin/assignments", host: ["{{base_url}}"], path: ["admin", "assignments"] }
                            }
                        },
                        {
                            name: "Get Assignment Detail",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "GET",
                                header: [],
                                url: { raw: "{{base_url}}/admin/assignments/{{assignmentId}}", host: ["{{base_url}}"], path: ["admin", "assignments", "{{assignmentId}}"] }
                            }
                        },
                        {
                            name: "Create Assignment",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "POST",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ evaluatorId: "69...39", evaluateeId: "69...5c", evaluationId: "69...bb" }, null, 2) },
                                url: { raw: "{{base_url}}/admin/assignments", host: ["{{base_url}}"], path: ["admin", "assignments"] }
                            }
                        },
                        {
                            name: "Update Assignment",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "PATCH",
                                header: [{ key: "Content-Type", value: "application/json" }],
                                body: { mode: "raw", raw: JSON.stringify({ evaluatorId: "newEvaluatorId" }, null, 2) },
                                url: { raw: "{{base_url}}/admin/assignments/{{assignmentId}}", host: ["{{base_url}}"], path: ["admin", "assignments", "{{assignmentId}}"] }
                            }
                        },
                        {
                            name: "Delete Assignment",
                            request: {
                                auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                                method: "DELETE",
                                header: [],
                                url: { raw: "{{base_url}}/admin/assignments/{{assignmentId}}", host: ["{{base_url}}"], path: ["admin", "assignments", "{{assignmentId}}"] }
                            }
                        }
                    ]
                }
            ]
        },
        {
            name: "Evaluator",
            item: [
                {
                    name: "List My Assignments to Grade",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/evaluator/assignments", host: ["{{base_url}}"], path: ["evaluator", "assignments"] }
                    }
                },
                {
                    name: "Get Assignment Details",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/evaluator/assignments/{{assignmentId}}", host: ["{{base_url}}"], path: ["evaluator", "assignments", "{{assignmentId}}"] }
                    }
                },
                {
                    name: "Save Grading Results",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "PUT",
                        header: [{ key: "Content-Type", value: "application/json" }],
                        body: { mode: "raw", raw: JSON.stringify({ results: [{ indicatorId: "69...3d", score: 3 }] }, null, 2) },
                        url: { raw: "{{base_url}}/evaluator/assignments/{{assignmentId}}/results", host: ["{{base_url}}"], path: ["evaluator", "assignments", "{{assignmentId}}", "results"] }
                    }
                },
                {
                    name: "Submit & Lock Grading",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "PATCH",
                        header: [],
                        url: { raw: "{{base_url}}/evaluator/assignments/{{assignmentId}}/submit", host: ["{{base_url}}"], path: ["evaluator", "assignments", "{{assignmentId}}", "submit"] }
                    }
                }
            ]
        },
        {
            name: "Evaluatee (Me)",
            item: [
                {
                    name: "List My Assigned Evaluations",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/me/evaluation", host: ["{{base_url}}"], path: ["me", "evaluation"] }
                    }
                },
                {
                    name: "Get My Evaluation Detail",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/me/evaluation/{{assignmentId}}", host: ["{{base_url}}"], path: ["me", "evaluation", "{{assignmentId}}"] }
                    }
                },
                {
                    name: "Upload Evidence (Requires FormData)",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "POST",
                        header: [],
                        body: {
                            mode: "formdata",
                            formdata: [
                                { key: "indicatorId", value: "69...3d", type: "text" },
                                { key: "file", type: "file", src: [] }
                            ]
                        },
                        url: { raw: "{{base_url}}/me/evidence", host: ["{{base_url}}"], path: ["me", "evidence"] }
                    }
                },
                {
                    name: "List My Evidence",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/me/evidence", host: ["{{base_url}}"], path: ["me", "evidence"] }
                    }
                },
                {
                    name: "Delete Evidence",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "DELETE",
                        header: [],
                        url: { raw: "{{base_url}}/me/evidence/{{evidenceId}}", host: ["{{base_url}}"], path: ["me", "evidence", "{{evidenceId}}"] }
                    }
                },
                {
                    name: "Submit & Notify Ready For Review",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "POST",
                        header: [],
                        url: { raw: "{{base_url}}/me/evaluation/{{assignmentId}}/submit", host: ["{{base_url}}"], path: ["me", "evaluation", "{{assignmentId}}", "submit"] }
                    }
                }
            ]
        },
        {
            name: "Reports & System",
            item: [
                {
                    name: "Normalized Chart Summary",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/reports/normalized", host: ["{{base_url}}"], path: ["reports", "normalized"] }
                    }
                },
                {
                    name: "Progress Summary",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/reports/progress", host: ["{{base_url}}"], path: ["reports", "progress"] }
                    }
                },
                {
                    name: "Get Departments",
                    request: {
                        auth: { type: "bearer", bearer: [{ key: "token", value: "{{jwt_token}}", type: "string" }] },
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/system/departments", host: ["{{base_url}}"], path: ["system", "departments"] }
                    }
                },
                {
                    name: "System Health",
                    request: {
                        method: "GET",
                        header: [],
                        url: { raw: "{{base_url}}/system/health", host: ["{{base_url}}"], path: ["system", "health"] }
                    }
                }
            ]
        }
    ]
};

fs.writeFileSync('c:/Users/Internet_Room2/Downloads/Front-Back/BackEva-main/postman_collection.json', JSON.stringify(collection, null, 2));
console.log('Postman collection successfully fully generated!');
