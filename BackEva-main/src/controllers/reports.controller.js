import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const normalized = (req, res) => res.json({});

export const progress = async (req, res, next) => {
    try {
        const { evaluationId } = req.query;

        // Base where clause, filter by a specific evaluation round if provided
        const where = {
            ...(evaluationId ? { evaluationId: String(evaluationId) } : {})
        };

        const assignments = await prisma.assignment.findMany({
            where,
            include: {
                evaluatee: {
                    select: { id: true, name: true, department: { select: { name: true } } }
                },
                evaluator: {
                    select: { id: true, name: true }
                },
                evaluation: {
                    include: {
                        topics: {
                            include: {
                                indicators: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                // Order by Evaluatee Name for a cleaner report reading
                evaluatee: {
                    name: 'asc'
                }
            }
        });

        // Loop and build the robust progress metadata for each assignment
        const detailedAssignments = await Promise.all(assignments.map(async (assignment) => {

            // Fetch evaluation results strictly associated with this active grading assignment
            const results = await prisma.evaluationResult.findMany({
                where: { assignmentId: assignment.id }
            });

            // Fetch any evidence files specifically uploaded by this evaluatee
            const evidences = await prisma.evidence.findMany({
                where: { evaluateeId: assignment.evaluateeId }
            });

            // Tabulate Score logic mirroring what is done in the Evaluation Form
            let totalIndicators = 0;
            let gradedIndicators = 0;
            let currentRawScore = 0;
            let maxRawScore = 0;

            if (assignment.evaluation && assignment.evaluation.topics) {
                assignment.evaluation.topics.forEach(topic => {
                    topic.indicators.forEach(ind => {
                        totalIndicators++;

                        // Check if the evaluator has stored a result for this indicator
                        const resultRecord = results.find(r => r.indicatorId === ind.id);
                        if (resultRecord && resultRecord.score !== null && resultRecord.score !== undefined) {
                            gradedIndicators++;
                            currentRawScore += resultRecord.score * (ind.weight || 1);
                        }

                        // Maximum possible raw bounds per indicator category type
                        const maxRatingBounds = ind.type === 'SCALE_1_4' ? 4 : 1;
                        maxRawScore += maxRatingBounds * (ind.weight || 1);
                    });
                });
            }

            // Percentage Math
            const progressPercent = totalIndicators === 0 ? 0 : Math.round((gradedIndicators / totalIndicators) * 100);
            const scorePercent = maxRawScore === 0 ? 0 : ((currentRawScore / maxRawScore) * 100);

            // Constructing the final node payload layout required for the React Admin Dash
            return {
                id: assignment.id,
                status: assignment.status,
                evaluatee: {
                    id: assignment.evaluatee.id,
                    name: assignment.evaluatee.name,
                    departmentName: assignment.evaluatee.department?.name || '-'
                },
                evaluator: {
                    id: assignment.evaluator.id,
                    name: assignment.evaluator.name
                },
                evaluationName: assignment.evaluation?.name || 'Unknown',
                progressDetails: {
                    totalIndicators,
                    gradedIndicators,
                    progressPercent
                },
                scoreDetails: {
                    currentRawScore,
                    maxRawScore,
                    scorePercentFormat: scorePercent.toFixed(2)
                },
                // Append the uploaded files array so the admin panel can generate clickable anchor mappings
                evidenceFiles: evidences
            };
        }));

        res.json({
            data: detailedAssignments
        });
    } catch (err) {
        console.error('Error fetching admin reports progress:', err);
        next(err);
    }
};