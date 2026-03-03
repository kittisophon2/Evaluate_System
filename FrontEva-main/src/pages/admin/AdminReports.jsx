import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { DownloadCloud, CheckCircle, Clock } from 'lucide-react';

const AdminReports = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                setLoading(true);
                const res = await api.get('/reports/progress');
                // The backend now returns { data: [...] }
                setData(res.data.data || []);
            } catch (error) {
                console.error("Failed to fetch reports", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500">กำลังโหลดรายงาน...</div>;

    const groupedData = data.reduce((acc, curr) => {
        const group = acc.find(g => g.evaluationName === curr.evaluationName);
        if (group) {
            group.items.push(curr);
        } else {
            acc.push({ evaluationName: curr.evaluationName, items: [curr] });
        }
        return acc;
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">รายงานผลรวบยอด</h1>
            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3">ผู้รับการประเมิน</th>
                                <th className="px-6 py-3">ผู้ประเมิน</th>
                                <th className="px-6 py-3 text-center">ความคืบหน้า</th>
                                <th className="px-6 py-3 text-center">คะแนน</th>
                                <th className="px-6 py-3 text-center">สถานะ</th>
                                <th className="px-6 py-3 text-center">หลักฐานแนบ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {groupedData.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                        ไม่มีข้อมูลรายงาน
                                    </td>
                                </tr>
                            ) : (
                                groupedData.map((group, groupIdx) => (
                                    <React.Fragment key={groupIdx}>
                                        <tr className="bg-gray-100 border-b border-gray-200">
                                            <td colSpan="6" className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-gray-800 text-base uppercase tracking-wider">
                                                        แบบประเมิน: <span className="text-primary-700">{group.evaluationName}</span>
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                        {group.items.map(item => (
                                            <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 pl-12">
                                                    <div className="font-semibold text-gray-800">{item.evaluatee.name}</div>
                                                    <div className="text-xs text-gray-400">{item.evaluatee.departmentName}</div>
                                                </td>
                                                <td className="px-6 py-4">{item.evaluator.name}</td>

                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <span className="font-bold text-primary-700">{item.progressDetails.progressPercent}%</span>
                                                        <span className="text-xs text-gray-400">
                                                            ทำแล้ว {item.progressDetails.gradedIndicators}/{item.progressDetails.totalIndicators} ข้อ
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-center">
                                                    <div className="font-extrabold text-secondary-600 text-lg">
                                                        {item.scoreDetails.scorePercentFormat}%
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {item.scoreDetails.currentRawScore} / {item.scoreDetails.maxRawScore} ดิบ
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-center">
                                                    {item.status === 'COMPLETED' ? (
                                                        <Badge variant="success" className="inline-flex items-center gap-1">
                                                            <CheckCircle size={12} /> เสร็จสิ้น
                                                        </Badge>
                                                    ) : item.status === 'SUBMITTED' ? (
                                                        <Badge variant="warning" className="inline-flex items-center gap-1">
                                                            <Clock size={12} /> รอผู้ประเมิน
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="secondary">รอดำเนินการ</Badge>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-[150px]">
                                                        {item.evidenceFiles && item.evidenceFiles.length > 0 ? (
                                                            item.evidenceFiles.map((file, idx) => (
                                                                <a
                                                                    key={file.id}
                                                                    href={`http://localhost:4000${file.filePath}`}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="text-primary-600 bg-primary-50 p-1.5 rounded-md hover:bg-primary-100 transition-colors border border-primary-200"
                                                                    title={`ไฟล์ #${idx + 1}`}
                                                                >
                                                                    <DownloadCloud size={16} />
                                                                </a>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs text-gray-400">ไม่มีไฟล์แนบ</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};
export default AdminReports;
