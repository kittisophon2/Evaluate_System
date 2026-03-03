import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

// POST /me/evidence
export const upload = async (req, res) => {
    try {
        const userId = req.user.id;
        const { indicatorId } = req.body;
        const file = req.file;

        if (!indicatorId || !file) {
            if (file) fs.unlinkSync(file.path);
            return res.status(400).json({ message: 'Indicator ID and file are required' });
        }

        // Check if an evidence already exists for this indicator and user
        const existingEvidence = await prisma.evidence.findUnique({
            where: {
                indicatorId_evaluateeId: {
                    indicatorId,
                    evaluateeId: userId
                }
            }
        });

        if (existingEvidence) {
            // Delete old file if exists
            if (fs.existsSync(existingEvidence.filePath)) {
                fs.unlinkSync(existingEvidence.filePath);
            }
            // Update existing record
            const updatedEvidence = await prisma.evidence.update({
                where: { id: existingEvidence.id },
                data: {
                    filePath: file.path,
                    mimeType: file.mimetype,
                    sizeBytes: file.size
                }
            });
            return res.json(updatedEvidence);
        }

        // Create new evidence record
        const newEvidence = await prisma.evidence.create({
            data: {
                indicatorId,
                evaluateeId: userId,
                filePath: file.path,
                mimeType: file.mimetype,
                sizeBytes: file.size
            }
        });

        res.status(201).json(newEvidence);
    } catch (error) {
        console.error('Error uploading evidence:', error);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

// GET /me/evidence
export const list = async (req, res) => {
    try {
        const userId = req.user.id;
        const evidence = await prisma.evidence.findMany({
            where: { evaluateeId: userId }
        });
        res.json(evidence);
    } catch (error) {
        console.error('Error fetching evidence:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

// DELETE /me/evidence/:id
export const remove = async (req, res) => {
    try {
        const userId = req.user.id;
        const evidenceId = req.params.id;

        const evidence = await prisma.evidence.findUnique({
            where: { id: evidenceId }
        });

        if (!evidence || evidence.evaluateeId !== userId) {
            return res.status(404).json({ message: 'Evidence not found or unauthorized' });
        }

        // Delete file from disk
        if (fs.existsSync(evidence.filePath)) {
            fs.unlinkSync(evidence.filePath);
        }

        await prisma.evidence.delete({
            where: { id: evidenceId }
        });

        res.json({ message: 'Evidence deleted successfully' });
    } catch (error) {
        console.error('Error deleting evidence:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};