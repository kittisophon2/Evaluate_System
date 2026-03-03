import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

//
// PUT /evaluator/assignments/:id/results
//
export const save = async (req, res, next) => {
    try {
        const assignmentId = String(req.params.id);
        const { items } = req.body;
        console.log(`[EVALUATOR_SAVE] Received request for assignmentId: ${assignmentId}`);
        console.log(`[EVALUATOR_SAVE] Payload items:`, JSON.stringify(items));

        if (!Array.isArray(items)) {
            return res.status(400).json({ message: 'Items must be an array' });
        }

        const assignment = await prisma.assignment.findFirst({
            where: {
                id: assignmentId,
                evaluatorId: req.user.id
            },
            include: { evaluation: true }
        });

        if (!assignment || !assignment.evaluation) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Only allow saving if assignment is not COMPLETED
        if (assignment.status === 'COMPLETED') {
            return res.status(409).json({ message: 'Cannot edit a completed assignment' });
        }

        // Save each indicator result using the EvaluationResult model
        await prisma.$transaction(async (tx) => {
            for (const item of items) {
                const { indicatorId, score } = item;

                const existingResult = await tx.evaluationResult.findFirst({
                    where: {
                        assignmentId,
                        indicatorId: String(indicatorId)
                    }
                });

                if (existingResult) {
                    await tx.evaluationResult.update({
                        where: { id: existingResult.id },
                        data: { score: Number(score) }
                    });
                } else {
                    await tx.evaluationResult.create({
                        data: {
                            assignmentId,
                            indicatorId: String(indicatorId),
                            score: Number(score)
                        }
                    });
                }
            }
        });
        console.log(`[EVALUATOR_SAVE] Transaction completed successfully`);

        res.json({ message: 'Results saved successfully' });
    } catch (err) {
        console.error('[EVALUATOR_SAVE] Error in saving evaluation results:', err);
        next(err);
    }
};

//
// PATCH /evaluator/assignments/:id/submit
//
export const submit = async (req, res, next) => {
    try {
        const assignmentId = String(req.params.id);

        const assignment = await prisma.assignment.findFirst({
            where: {
                id: assignmentId,
                evaluatorId: req.user.id
            },
            include: { evaluation: true }
        });

        if (!assignment || !assignment.evaluation) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Only allow submitting if assignment is not COMPLETED
        if (assignment.status === 'COMPLETED') {
            return res.status(409).json({ message: 'Cannot submit a completed assignment' });
        }

        // Update the assignment status to COMPLETED
        await prisma.assignment.update({
            where: { id: assignmentId },
            data: { status: 'COMPLETED' }
        });

        res.json({ message: 'Evaluation submitted successfully' });
    } catch (err) {
        console.error('Error in submitting evaluation:', err);
        next(err);
    }
};
