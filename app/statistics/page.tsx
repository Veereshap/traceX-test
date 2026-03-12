// pages/statistics.tsx
"use client"
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
    Box,
    Button,
    Divider,
    Flex,
    Grid,
    Heading,
    Input,
    Select,
    Spinner,
    Text,
    Tabs,
    TabList,
    TabPanels,
    Tab,
    TabPanel,
    Tooltip,
    useBreakpointValue,
    useColorMode,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
} from "@chakra-ui/react";
import axios from "axios";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    ArcElement,
    Title,
    Tooltip as ChartTooltip,
    Legend,
    TimeScale,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";
import { Download, Briefcase, FileText } from "lucide-react";
import { useRouter } from 'next/navigation';

ChartJS.register(
    CategoryScale, LinearScale, BarElement, PointElement, LineElement,
    ArcElement, Title, ChartTooltip, Legend, TimeScale
);

import { getAllCases, getEvidences, isAtLeastAnalyst } from "@/utils/helpers";

// FIX: Reusable themed Select props -- eliminates hardcoded gray borders
const themedSelectProps = {
    size: "md" as const,
    borderRadius: "md",
    bg: "hsl(var(--card))",
    color: "hsl(var(--foreground))",
    borderColor: "hsl(var(--border))",
    _hover: { borderColor: "hsl(var(--ring))" },
    _focus: { borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" },
};

const themedInputProps = {
    size: "md" as const,
    borderRadius: "md",
    className: "bg-background text-foreground border-input placeholder:text-muted-foreground",
    _hover: { borderColor: "hsl(var(--ring))" },
    _focus: { borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" },
};

const StatisticsPage: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(true);
    const [allowed, setAllowed] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [cases, setCases] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [caseTypeFilter, setCaseTypeFilter] = useState<string>("");
    const [caseStatusFilter, setCaseStatusFilter] = useState<string>("");
    const [courtIdFilter, setCourtIdFilter] = useState<string>("");
    const [sortBy, setSortBy] = useState<string>("startDateTime");
    const [sortOrder, setSortOrder] = useState<string>("asc");
    const [selectedCaseId, setSelectedCaseId] = useState<string>("");
    const [evidenceList, setEvidenceList] = useState<any[]>([]);
    const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>("");
    const [auditTrail, setAuditTrail] = useState<any>(null);
    const [aggregatedAuditTrail, setAggregatedAuditTrail] = useState<any>(null);
    const router = useRouter();
    const contentRef = useRef<HTMLDivElement>(null);
    const mountedRef = useRef<boolean>(true);
    const isMobile = useBreakpointValue({ base: true, md: false });
    const { colorMode } = useColorMode();
    const isDark = colorMode === "dark";

    const chartTextColor = isDark ? "#e5e5e5" : "#171717";
    const chartMutedColor = isDark ? "#a3a3a3" : "#525252";
    const chartGridColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";

    const chartOptions = useMemo(() => ({
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: true, labels: { color: chartTextColor } } },
        scales: {
            x: { ticks: { color: chartMutedColor }, grid: { color: chartGridColor } },
            y: { ticks: { color: chartMutedColor }, grid: { color: chartGridColor } },
        },
    }), [chartTextColor, chartMutedColor, chartGridColor]);

    const pieChartOptions = useMemo(() => ({
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: true, labels: { color: chartTextColor } } },
    }), [chartTextColor]);

    useEffect(() => { return () => { mountedRef.current = false; }; }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const access = await isAtLeastAnalyst();
                if (!access) { router.push("/request-access"); return; }
                if (!mountedRef.current) return;
                setAllowed(true);
                const casesResponse = await getAllCases();
                if (!mountedRef.current) return;
                if (casesResponse.status) { setCases(casesResponse.cases); }
                else { throw new Error("Failed to fetch blockchain cases."); }
            } catch (err: any) {
                console.error(err);
                if (mountedRef.current) setError(err.message);
            } finally { if (mountedRef.current) setLoading(false); }
        };
        fetchData();
    }, [router]);

    useEffect(() => {
        if (selectedCaseId) {
            (async () => {
                try {
                    const res = await getEvidences(Number(selectedCaseId));
                    if (!mountedRef.current) return;
                    if (res.status) { setEvidenceList(res.evidences); } else { setEvidenceList([]); }
                } catch (err: any) { console.error(err); if (mountedRef.current) setEvidenceList([]); }
            })();
        } else { setEvidenceList([]); setSelectedEvidenceId(""); }
    }, [selectedCaseId]);

    useEffect(() => {
        if (selectedEvidenceId && selectedEvidenceId !== "all") {
            (async () => {
                try {
                    const response = await axios.get(`/api/auditTrail/${selectedEvidenceId}`);
                    if (!mountedRef.current) return;
                    if (response.data && response.data.success) { setAuditTrail(response.data.data); } else { setAuditTrail(null); }
                } catch (err: any) { console.error(err); if (mountedRef.current) setAuditTrail(null); }
            })();
        } else { setAuditTrail(null); }
    }, [selectedEvidenceId]);

    useEffect(() => {
        if (selectedCaseId && selectedEvidenceId === "all" && evidenceList.length > 0) {
            (async () => {
                try {
                    const promises = evidenceList.map((evidence) => axios.get(`/api/auditTrail/${evidence.evidenceId}`));
                    const responses = await Promise.all(promises);
                    if (!mountedRef.current) return;
                    let aggregateActions: any[] = [];
                    responses.forEach((res) => {
                        if (res.data && res.data.success && res.data.data && res.data.data.actions) {
                            aggregateActions = aggregateActions.concat(res.data.data.actions);
                        }
                    });
                    setAggregatedAuditTrail({ actions: aggregateActions });
                } catch (err: any) { console.error(err); if (mountedRef.current) setAggregatedAuditTrail(null); }
            })();
        } else { setAggregatedAuditTrail(null); }
    }, [selectedCaseId, selectedEvidenceId, evidenceList]);

    const filteredCases = useMemo(() => {
        let result = cases.filter((c) => {
            const matchesSearch = !searchTerm || (c.caseDescription ?? "").toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = !caseTypeFilter || c.caseType === caseTypeFilter;
            const matchesStatus = !caseStatusFilter || c.status === caseStatusFilter;
            const matchesCourt = !courtIdFilter || c.courtId === courtIdFilter;
            return matchesSearch && matchesType && matchesStatus && matchesCourt;
        });
        result.sort((a, b) => {
            if (sortBy === "startDateTime") {
                return sortOrder === "asc"
                    ? new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()
                    : new Date(b.startDateTime).getTime() - new Date(a.startDateTime).getTime();
            } else if (sortBy === "caseId") { return sortOrder === "asc" ? a.caseId - b.caseId : b.caseId - a.caseId; }
            return 0;
        });
        return result;
    }, [cases, searchTerm, caseTypeFilter, caseStatusFilter, courtIdFilter, sortBy, sortOrder]);

    const casesByTypeData = useMemo(() => {
        const counts: Record<string, number> = {};
        filteredCases.forEach((c) => { counts[c.caseType] = (counts[c.caseType] || 0) + 1; });
        return { labels: Object.keys(counts), datasets: [{ label: "Cases by Type", data: Object.values(counts), backgroundColor: "rgba(75,192,192,0.6)" }] };
    }, [filteredCases]);

    const casesByCourtData = useMemo(() => {
        const counts: Record<string, number> = {};
        filteredCases.forEach((c) => { counts[c.courtId] = (counts[c.courtId] || 0) + 1; });
        return { labels: Object.keys(counts), datasets: [{ label: "Cases by Court", data: Object.values(counts), backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#FF9F40"] }] };
    }, [filteredCases]);

    const casesByStatusData = useMemo(() => {
        const counts: Record<string, number> = {};
        filteredCases.forEach((c) => { counts[c.status] = (counts[c.status] || 0) + 1; });
        return { labels: Object.keys(counts), datasets: [{ label: "Cases by Status", data: Object.values(counts), backgroundColor: ["#FF6384", "#4BC0C0", "#FFCE56", "#9966FF", "#36A2EB"] }] };
    }, [filteredCases]);

    const evidencesDistributionData = useMemo(() => {
        const dist: Record<number, number> = {};
        filteredCases.forEach((c) => { const count = c.totalEvidences; dist[count] = (dist[count] || 0) + 1; });
        return { labels: Object.keys(dist), datasets: [{ label: "Evidences per Case", data: Object.values(dist), backgroundColor: "rgba(255,159,64,0.6)" }] };
    }, [filteredCases]);

    const casesOverTimeData = useMemo(() => {
        const timeCounts: Record<string, number> = {};
        filteredCases.forEach((c) => { const dateStr = new Date(c.startDateTime).toLocaleDateString(); timeCounts[dateStr] = (timeCounts[dateStr] || 0) + 1; });
        const sortedDates = Object.keys(timeCounts).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
        return { labels: sortedDates, datasets: [{ label: "Cases Over Time", data: sortedDates.map((date) => timeCounts[date]), fill: false, borderColor: "rgba(153,102,255,1)" }] };
    }, [filteredCases]);

    const totalCases = filteredCases.length;
    const totalEvidences = filteredCases.reduce((acc, c) => acc + Number(c.totalEvidences || 0), 0);
    const custodySource = selectedEvidenceId === "all" ? aggregatedAuditTrail : auditTrail;

    const { custodyTransfersData, custodyDates } = useMemo(() => {
        let approved: Record<string, number> = {};
        let pending: Record<string, number> = {};
        if (custodySource && Array.isArray(custodySource.actions)) {
            custodySource.actions.forEach((action: any) => {
                if (action.actionType === "Custody transferred") {
                    const date = new Date(action.timestamp).toLocaleDateString();
                    if (action.approval && action.approval.approved) { approved[date] = (approved[date] || 0) + 1; }
                    else if (action.approval && action.approval.pending) { pending[date] = (pending[date] || 0) + 1; }
                }
            });
        }
        const datesSet = new Set([...Object.keys(approved), ...Object.keys(pending)]);
        const dates = Array.from(datesSet).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
        return {
            custodyDates: dates,
            custodyTransfersData: {
                labels: dates,
                datasets: [
                    { label: "Approved Transfers", data: dates.map((d) => approved[d] || 0), borderColor: "green", fill: false },
                    { label: "Pending Transfers", data: dates.map((d) => pending[d] || 0), borderColor: "orange", fill: false },
                ],
            },
        };
    }, [custodySource]);

    // FIX: Safe substring helper -- prevents crash on null/undefined
    const safeSubstring = (str: any, len: number) => {
        if (typeof str === "string") return str.substring(0, len);
        return "No description";
    };

    // FIX: Status badge styling using CSS variable tokens
    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case "Open": return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30";
            case "Under Investigation": return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
            default: return "bg-muted text-muted-foreground border-border";
        }
    };

    const handleDownloadPDF = async () => {
        if (contentRef.current) {
            const canvas = await html2canvas(contentRef.current, { scale: 2, useCORS: true, backgroundColor: isDark ? "#0a0a0a" : "#ffffff" });
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("l", "pt", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save("statistics_report.pdf");
        }
    };

    if (loading) { return (<Flex align="center" justify="center" height="100vh"><Spinner size="xl" /></Flex>); }
    if (error) { return (<Flex align="center" justify="center" height="100vh"><Text color="red.500" fontSize="xl">{error}</Text></Flex>); }
    if (!allowed) { return (<Flex align="center" justify="center" height="100vh"><Text fontSize="xl">Access Denied</Text></Flex>); }

    return (
        <Box maxW="1400px" mx="auto" px={8} py={12} className="bg-muted/40" ref={contentRef}>
            <Box mb={8}>
                <Heading mb={2} textAlign="left" size="xl" color="hsl(var(--foreground))" fontWeight="bold">
                    Case & Evidence Statistics Dashboard
                </Heading>
                <Text color="hsl(var(--muted-foreground))" fontSize="md">
                    Comprehensive analytics and insights for cases and evidence.
                </Text>
            </Box>

            {/* FIX: Summary cards -- elevated with accent left-border + icons */}
            <Flex justify="flex-start" gap={6} mb={8} flexWrap="wrap">
                <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderLeft="3px solid hsl(var(--primary))" borderRadius="xl" minW="240px" boxShadow="md">
                    <Flex align="center" gap={3} mb={2}>
                        <Box p={2} borderRadius="lg" bg="hsl(var(--primary) / 0.1)"><Briefcase size={18} className="text-primary" /></Box>
                        <Text fontSize="sm" color="hsl(var(--muted-foreground))" fontWeight="medium">Total Cases</Text>
                    </Flex>
                    <Text fontSize="3xl" fontWeight="bold" color="hsl(var(--foreground))" mb={1}>{totalCases}</Text>
                    <Text fontSize="xs" color="hsl(var(--muted-foreground))">Filtered cases count</Text>
                </Box>
                <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderLeft="3px solid hsl(var(--info))" borderRadius="xl" minW="240px" boxShadow="md">
                    <Flex align="center" gap={3} mb={2}>
                        <Box p={2} borderRadius="lg" bg="hsl(var(--info) / 0.1)"><FileText size={18} className="text-blue-500" /></Box>
                        <Text fontSize="sm" color="hsl(var(--muted-foreground))" fontWeight="medium">Total Evidences</Text>
                    </Flex>
                    <Text fontSize="3xl" fontWeight="bold" color="hsl(var(--foreground))" mb={1}>{totalEvidences}</Text>
                    <Text fontSize="xs" color="hsl(var(--muted-foreground))">Aggregated evidences count</Text>
                </Box>
            </Flex>

            {/* FIX: Filters -- recessed muted bg, no shadow, grouped into 2 rows */}
            <Box p={6} mb={8} bg="hsl(var(--muted))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl">
                <Heading size="lg" mb={4} color="hsl(var(--foreground))" fontWeight="semibold">Filters & Controls</Heading>
                <Flex direction="row" gap={4} flexWrap="wrap" mb={4}>
                    <Input placeholder="Search Case Description" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} maxW="300px" {...themedInputProps} />
                    <Select placeholder="Filter by Case Type" value={caseTypeFilter} onChange={(e) => setCaseTypeFilter(e.target.value)} maxW="200px" {...themedSelectProps}>
                        {Array.from(new Set(cases.map((c) => c.caseType))).map((type) => (<option key={type} value={type}>{type}</option>))}
                    </Select>
                    <Select placeholder="Filter by Case Status" value={caseStatusFilter} onChange={(e) => setCaseStatusFilter(e.target.value)} maxW="200px" {...themedSelectProps}>
                        {Array.from(new Set(cases.map((c) => c.status))).map((status) => (<option key={status} value={status}>{status}</option>))}
                    </Select>
                    <Select placeholder="Filter by FIR No." value={courtIdFilter} onChange={(e) => setCourtIdFilter(e.target.value)} maxW="200px" {...themedSelectProps}>
                        {Array.from(new Set(cases.map((c) => c.courtId))).map((court) => (<option key={court} value={court}>{court}</option>))}
                    </Select>
                </Flex>
                <Flex direction="row" gap={4} flexWrap="wrap" align="center">
                    <Select placeholder="Sort By" value={sortBy} onChange={(e) => setSortBy(e.target.value)} maxW="200px" {...themedSelectProps}>
                        <option value="startDateTime">Start Date</option>
                        <option value="caseId">Case ID</option>
                    </Select>
                    <Select placeholder="Sort Order" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} maxW="150px" {...themedSelectProps}>
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </Select>
                    <Tooltip label="Export as PDF" hasArrow>
                        <Button bg="hsl(var(--primary))" color="hsl(var(--primary-foreground))" onClick={handleDownloadPDF} _hover={{ bg: "hsl(var(--primary) / 0.85)" }} size="md" borderRadius="md" aria-label="Export statistics as PDF" gap={2}>
                            <Download size={18} /> Export PDF
                        </Button>
                    </Tooltip>
                </Flex>
                <Text mt={4} color="hsl(var(--muted-foreground))" fontSize="sm">Use these filters to update the charts below in real-time.</Text>
            </Box>

            <Divider mb={6} />
            <Heading size="lg" mb={6} color="hsl(var(--foreground))" fontWeight="semibold">Overall Statistics</Heading>

            {/* FIX: Empty state when no cases match filters */}
            {filteredCases.length === 0 ? (
                <Box p={10} mb={8} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" textAlign="center">
                    <Text fontSize="lg" color="hsl(var(--muted-foreground))" mb={2}>No cases match your filters</Text>
                    <Text fontSize="sm" color="hsl(var(--muted-foreground))">Try adjusting the search term or filter criteria above.</Text>
                </Box>
            ) : isMobile ? (
                <Tabs variant="enclosed" isFitted mb={6}>
                    <TabList mb="1em"><Tab>Type</Tab><Tab>Court</Tab><Tab>Status</Tab><Tab>Evidence</Tab></TabList>
                    <TabPanels>
                        <TabPanel><Box height={{ base: "220px", md: "300px" }} w="100%"><Bar data={casesByTypeData} options={chartOptions} /></Box></TabPanel>
                        <TabPanel><Box height={{ base: "220px", md: "300px" }} w="100%"><Pie data={casesByCourtData} options={pieChartOptions} /></Box></TabPanel>
                        <TabPanel><Box height={{ base: "220px", md: "300px" }} w="100%"><Pie data={casesByStatusData} options={pieChartOptions} /></Box></TabPanel>
                        <TabPanel><Box height={{ base: "220px", md: "300px" }} w="100%"><Bar data={evidencesDistributionData} options={chartOptions} /></Box></TabPanel>
                    </TabPanels>
                </Tabs>
            ) : (
                <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={6} mb={8}>
                    <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" w="100%" boxShadow="sm">
                        <Heading size="md" mb={2} color="hsl(var(--foreground))" fontWeight="semibold">Cases by Type</Heading>
                        <Text fontSize="sm" mb={4} color="hsl(var(--muted-foreground))">Distribution of cases by type.</Text>
                        <Box height={{ base: "220px", md: "300px", lg: "350px" }} w="100%"><Bar data={casesByTypeData} options={chartOptions} /></Box>
                    </Box>
                    <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" w="100%" boxShadow="sm">
                        <Heading size="md" mb={2} color="hsl(var(--foreground))" fontWeight="semibold">Cases by Court</Heading>
                        <Text fontSize="sm" mb={4} color="hsl(var(--muted-foreground))">Distribution of cases across courts.</Text>
                        <Box height={{ base: "220px", md: "300px", lg: "350px" }} w="100%"><Pie data={casesByCourtData} options={pieChartOptions} /></Box>
                    </Box>
                    <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" w="100%" boxShadow="sm">
                        <Heading size="md" mb={2} color="hsl(var(--foreground))" fontWeight="semibold">Cases by Status</Heading>
                        <Text fontSize="sm" mb={4} color="hsl(var(--muted-foreground))">How cases are progressing by status.</Text>
                        <Box height={{ base: "220px", md: "300px", lg: "350px" }} w="100%"><Pie data={casesByStatusData} options={pieChartOptions} /></Box>
                    </Box>
                    <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" w="100%" boxShadow="sm">
                        <Heading size="md" mb={2} color="hsl(var(--foreground))" fontWeight="semibold">Distribution of Evidences</Heading>
                        <Text fontSize="sm" mb={4} color="hsl(var(--muted-foreground))">Frequency distribution of evidences count per case.</Text>
                        <Box height={{ base: "220px", md: "300px", lg: "350px" }} w="100%"><Bar data={evidencesDistributionData} options={chartOptions} /></Box>
                    </Box>
                </Grid>
            )}

            <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" mb={8} boxShadow="sm">
                <Heading size="md" mb={2} color="hsl(var(--foreground))" fontWeight="semibold">Cases Over Time</Heading>
                <Text fontSize="sm" mb={4} color="hsl(var(--muted-foreground))">Trend of cases filed over time based on start date.</Text>
                <Box height={{ base: "220px", md: "300px", lg: "350px" }} w="100%"><Line data={casesOverTimeData} options={chartOptions} /></Box>
            </Box>

            <Divider mb={6} />

            {/* Custody Transfers */}
            <Heading size="lg" mb={4} color="hsl(var(--foreground))" fontWeight="semibold">Evidence Custody Transfers</Heading>
            <Text mb={6} color="hsl(var(--muted-foreground))" fontSize="md">Select a case to review custody transfers. Choose a specific evidence for its timeline or select &quot;All Evidences&quot; for aggregated data.</Text>
            <Flex direction={{ base: "column", md: "row" }} gap={4} mb={6}>
                <Select placeholder="Select Case" value={selectedCaseId} onChange={(e) => { setSelectedCaseId(e.target.value); setSelectedEvidenceId("all"); }} maxW="300px" {...themedSelectProps}>
                    {filteredCases.map((c) => (<option key={c.caseId} value={c.caseId}>{`Case ${c.caseId} - ${safeSubstring(c.caseDescription, 20)}...`}</option>))}
                </Select>
                <Select placeholder="Select Evidence (or All)" value={selectedEvidenceId} onChange={(e) => setSelectedEvidenceId(e.target.value)} maxW="300px" isDisabled={!selectedCaseId || evidenceList.length === 0} {...themedSelectProps} _disabled={{ opacity: 0.5, cursor: "not-allowed" }}>
                    <option value="all">All Evidences (Aggregate)</option>
                    {evidenceList.map((evidence) => (<option key={evidence.evidenceId} value={evidence.evidenceId}>{`Evidence ${evidence.evidenceId} - ${safeSubstring(evidence.description, 20)}...`}</option>))}
                </Select>
            </Flex>
            <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" mb={8} boxShadow="sm">
                <Heading size="md" mb={2} color="hsl(var(--foreground))" fontWeight="semibold">Custody Transfers Timeline</Heading>
                <Text fontSize="sm" mb={4} color="hsl(var(--muted-foreground))">The timeline displays custody transfers as approved or pending.</Text>
                {custodyDates.length > 0 ? (
                    <Box height={{ base: "220px", md: "300px", lg: "350px" }} w="100%"><Line data={custodyTransfersData} options={chartOptions} /></Box>
                ) : (
                    <Text color="hsl(var(--muted-foreground))">No custody transfer events found for the selected option.</Text>
                )}
                {/* FIX: Custody detail table -- Chakra Table with themed borders + striping (replaces raw HTML) */}
                {(selectedEvidenceId !== "" && (auditTrail || aggregatedAuditTrail)) && (
                    <Box mt={4}>
                        <Heading size="sm" mb={2} color="hsl(var(--foreground))">Detailed Custody Transfer Events</Heading>
                        <Box overflowY="auto" maxH="300px">
                            <Table variant="simple" size="sm" className="table-striped">
                                <Thead bg="hsl(var(--muted))">
                                    <Tr>
                                        <Th color="hsl(var(--foreground))" borderColor="hsl(var(--border))">Action Type</Th>
                                        <Th color="hsl(var(--foreground))" borderColor="hsl(var(--border))">Timestamp</Th>
                                        <Th color="hsl(var(--foreground))" borderColor="hsl(var(--border))">User Address</Th>
                                        <Th color="hsl(var(--foreground))" borderColor="hsl(var(--border))">Details</Th>
                                    </Tr>
                                </Thead>
                                <Tbody>
                                    {(selectedEvidenceId === "all" ? aggregatedAuditTrail?.actions : auditTrail?.actions)
                                        ?.filter((a: any) => a.actionType === "Custody transferred")
                                        .map((action: any, idx: number) => (
                                            <Tr key={`custody-${action.timestamp}-${idx}`} _hover={{ bg: "hsl(var(--accent))" }}>
                                                <Td borderColor="hsl(var(--border))" color="hsl(var(--foreground))">{action.actionType}</Td>
                                                <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{new Date(action.timestamp).toLocaleString()}</Td>
                                                <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{action.userAddress}</Td>
                                                <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{action.details}</Td>
                                            </Tr>
                                        ))}
                                </Tbody>
                            </Table>
                        </Box>
                    </Box>
                )}
            </Box>

            <Divider mb={8} />

            {/* Detailed Cases Table -- FIX: table-striped for alternating rows */}
            <Box p={6} bg="hsl(var(--card))" borderWidth="1px" borderColor="hsl(var(--border))" borderRadius="xl" mb={8} boxShadow="sm">
                <Heading size="md" mb={4} color="hsl(var(--foreground))" fontWeight="semibold">Detailed Cases (Total: {filteredCases.length})</Heading>
                <Box overflowX="auto">
                    <Table variant="simple" className="table-striped">
                        <Thead bg="hsl(var(--muted))">
                            <Tr>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Case ID</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">FIR No.</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Description</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Type</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Petitioner</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Respondent</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Start Date</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Status</Th>
                                <Th color="hsl(var(--foreground))" fontWeight="semibold" borderColor="hsl(var(--border))">Evidences</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {filteredCases.map((c) => (
                                <Tr key={c.caseId} _hover={{ bg: "hsl(var(--accent))" }} transition="background-color 0.2s">
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--foreground))" fontWeight="medium">{c.caseId}</Td>
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{c.courtId}</Td>
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{c.caseDescription}</Td>
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{c.caseType}</Td>
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{c.petitioner}</Td>
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{c.respondent}</Td>
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{new Date(c.startDateTime).toLocaleString()}</Td>
                                    <Td borderColor="hsl(var(--border))">
                                        <Box as="span" px={2} py={1} borderRadius="md" fontSize="xs" fontWeight="semibold" borderWidth="1px"
                                            className={`inline-flex items-center ${getStatusBadgeClass(c.status)}`}>{c.status}</Box>
                                    </Td>
                                    <Td borderColor="hsl(var(--border))" color="hsl(var(--muted-foreground))">{c.totalEvidences}</Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </Box>
            </Box>
        </Box>
    );
};

export default StatisticsPage;