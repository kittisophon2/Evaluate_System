import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const myEvaluation = async (req, res) => {
    try {
        const userId = req.user.id; // from auth middleware

        // Fetch assignments where the logged-in user is the Evaluatee
        const assignments = await prisma.assignment.findMany({
            where: {
                evaluateeId: userId
            },
            include: {
                evaluator: {
                    select: { id: true, name: true, email: true }
                },
                evaluation: {
                    include: {
                        topics: {
                            include: {
                                indicators: true
                            },
                            orderBy: {
                                // if we had orderIndex we would order by it, but schema doesn't have it standard
                                name: 'asc'
                            }
                        }
                    }
                }
            }
        });

        res.json(assignments);
    } catch (error) {
        console.error('Error fetching my evaluations:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

export const myEvaluationDetail = async (req, res) => {
    try {
        const userId = req.user.id;
        const assignmentId = req.params.id;

        const assignment = await prisma.assignment.findFirst({
            where: {
                id: assignmentId,
                evaluateeId: userId
            },
            include: {
                evaluator: {
                    select: { id: true, name: true, email: true }
                },
                evaluation: {
                    include: {
                        topics: {
                            include: {
                                indicators: true
                            },
                            orderBy: { name: 'asc' }
                        }
                    }
                }
            }
        });

        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found or unauthorized' });
        }

        // Fetch evaluation results manually since relation isn't implicitly accessible by assignment include
        const results = await prisma.evaluationResult.findMany({
            where: { assignmentId: assignment.id }
        });

        res.json({ ...assignment, results });
    } catch (error) {
        console.error('Error fetching my evaluation detail:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

export const submitEvaluation = async (req, res) => {
    try {
        const userId = req.user.id;
        const assignmentId = req.params.id;

        const assignment = await prisma.assignment.findFirst({
            where: {
                id: assignmentId,
                evaluateeId: userId
            }
        });

        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found or unauthorized' });
        }

        if (assignment.status === 'COMPLETED') {
            return res.status(400).json({ message: 'Evaluation is already completed and cannot be resubmitted' });
        }

        const updatedAssignment = await prisma.assignment.update({
            where: { id: assignment.id },
            data: { status: 'SUBMITTED' }
        });

        res.json({ message: 'Evaluation submitted successfully', assignment: updatedAssignment });
    } catch (error) {
        console.error('Error submitting evaluation:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};