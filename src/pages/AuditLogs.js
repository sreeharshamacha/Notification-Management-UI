import React, { useState, useEffect } from 'react';
import { Table, Title, Text, Card, Group, Badge, ScrollArea, TextInput, LoadingOverlay } from '@mantine/core';
import { IconSearch, IconHistory } from '@tabler/icons-react';
import { managementService } from '../services/api';

const AuditLogs = () => {
    const [audits, setAudits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchAudits();
    }, []);

    const fetchAudits = async () => {
        try {
            setLoading(true);
            const response = await managementService.getAudits();
            if (response.data && response.data.data) {
                // Sort by timestamp descending
                const sortedData = response.data.data.sort((a, b) =>
                    new Date(b.timestamp) - new Date(a.timestamp)
                );
                setAudits(sortedData);
            }
        } catch (error) {
            console.error('Error fetching audits:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'COMPLETED': return 'green';
            case 'FAILED': return 'red';
            case 'IN_PROGRESS': return 'blue';
            default: return 'gray';
        }
    };

    const filteredAudits = audits.filter(audit =>
        audit.action.toLowerCase().includes(search.toLowerCase()) ||
        audit.performedBy.toLowerCase().includes(search.toLowerCase()) ||
        (audit.details && audit.details.toLowerCase().includes(search.toLowerCase())) ||
        (audit.status && audit.status.toLowerCase().includes(search.toLowerCase()))
    );

    const rows = filteredAudits.map((audit) => (
        <Table.Tr key={audit.id}>
            <Table.Td>
                <Text size="sm" fw={500}>{audit.action}</Text>
            </Table.Td>
            <Table.Td>
                <Badge variant="light" color={getStatusColor(audit.status)}>
                    {audit.status || 'N/A'}
                </Badge>
            </Table.Td>
            <Table.Td>
                <Text size="sm">{audit.performedBy}</Text>
            </Table.Td>
            <Table.Td>
                <Text size="xs" c="dimmed">
                    {new Date(audit.timestamp).toLocaleString()}
                </Text>
            </Table.Td>
            <Table.Td>
                <Text size="sm" style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {audit.details}
                </Text>
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <div style={{ position: 'relative' }}>
            <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />

            <Group justify="space-between" mb="xl">
                <Group>
                    <IconHistory size={32} color="var(--mantine-color-red-filled)" />
                    <div>
                        <Title order={2}>Audit Logs</Title>
                        <Text size="sm" c="dimmed">Transaction history and processing status</Text>
                    </div>
                </Group>

                <TextInput
                    placeholder="Search audits..."
                    leftSection={<IconSearch size={16} />}
                    value={search}
                    onChange={(event) => setSearch(event.currentTarget.value)}
                    style={{ width: 300 }}
                />
            </Group>

            <Card withBorder radius="md" shadow="sm" p={0}>
                <ScrollArea h={600}>
                    <Table verticalSpacing="sm" highlightOnHover stripe="even">
                        <Table.Thead bg="gray.0">
                            <Table.Tr>
                                <Table.Th>Action</Table.Th>
                                <Table.Th>Status</Table.Th>
                                <Table.Th>Performed By</Table.Th>
                                <Table.Th>Timestamp</Table.Th>
                                <Table.Th>Details</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {rows.length > 0 ? rows : (
                                <Table.Tr>
                                    <Table.Td colSpan={5} align="center">
                                        <Text py="xl" c="dimmed">No audit logs found</Text>
                                    </Table.Td>
                                </Table.Tr>
                            )}
                        </Table.Tbody>
                    </Table>
                </ScrollArea>
            </Card>
        </div>
    );
};

export default AuditLogs;
