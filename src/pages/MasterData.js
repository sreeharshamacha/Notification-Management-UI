import React, { useEffect, useState } from 'react';
import {
    Title, Text, Button, Table, ActionIcon, Group,
    TextInput, Stack, Paper, Box, Select
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconTrash, IconPlus, IconArrowLeft } from '@tabler/icons-react';
import { masterDataService } from '../services/api';

const MasterData = () => {
    const [masterDataList, setMasterDataList] = useState([]);
    const [opened, setOpened] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const form = useForm({
        initialValues: {
            category: '',
            masterKey: '',
            masterValue: '',
            status: '01',
        },
        validate: {
            category: (value) => (value.length < 2 ? 'Category too short' : null),
            masterKey: (value) => (value.length < 1 ? 'Key is required' : null),
            masterValue: (value) => (value.length < 1 ? 'Value is required' : null),
        },
    });

    const fetchMasterData = async () => {
        try {
            const response = await masterDataService.list();
            setMasterDataList(response.data.data);
        } catch (error) {
            notifications.show({ title: 'Error', message: 'Failed to fetch master data', color: 'red' });
        }
    };

    useEffect(() => {
        fetchMasterData();
    }, []);

    const handleCreate = () => {
        setEditingItem(null);
        form.reset();
        setOpened(true);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        form.setValues({
            category: item.category,
            masterKey: item.masterKey,
            masterValue: item.masterValue,
            status: item.status,
        });
        setOpened(true);
    };

    const handleSubmit = async (values) => {
        try {
            if (editingItem) {
                await masterDataService.update({ ...values, id: editingItem.id });
                notifications.show({ title: 'Success', message: 'Master data updated successfully', color: 'green' });
            } else {
                await masterDataService.add(values);
                notifications.show({ title: 'Success', message: 'Master data added successfully', color: 'green' });
            }
            setOpened(false);
            fetchMasterData();
        } catch (error) {
            notifications.show({ title: 'Error', message: 'Failed to save master data', color: 'red' });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await masterDataService.delete(id);
                notifications.show({ title: 'Success', message: 'Master data deleted successfully', color: 'green' });
                fetchMasterData();
            } catch (error) {
                notifications.show({ title: 'Error', message: 'Failed to delete master data', color: 'red' });
            }
        }
    };

    const rows = masterDataList.map((item) => (
        <Table.Tr key={item.id}>
            <Table.Td>{item.category}</Table.Td>
            <Table.Td>{item.masterKey}</Table.Td>
            <Table.Td>{item.masterValue}</Table.Td>
            <Table.Td>{item.status === '01' ? 'Active' : 'In-Active'}</Table.Td>
            <Table.Td>
                <Group gap="xs">
                    <ActionIcon color="blue" variant="subtle" onClick={() => handleEdit(item)}>
                        <IconEdit size={16} />
                    </ActionIcon>
                    <ActionIcon color="red" variant="subtle" onClick={() => handleDelete(item.id)}>
                        <IconTrash size={16} />
                    </ActionIcon>
                </Group>
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <Box p="md">
            <Group justify="space-between" mb="lg">
                <Title order={2}>Master Data Management</Title>
                {!opened && (
                    <Button leftSection={<IconPlus size={16} />} onClick={handleCreate}>
                        Add Master Data
                    </Button>
                )}
            </Group>

            {!opened ? (
                <Paper withBorder p="md" radius="md">
                    <Table verticalSpacing="sm">
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Category</Table.Th>
                                <Table.Th>Key</Table.Th>
                                <Table.Th>Value</Table.Th>
                                <Table.Th>Status</Table.Th>
                                <Table.Th>Actions</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {rows.length > 0 ? rows : <Table.Tr><Table.Td colSpan={5} align="center"><Text c="dimmed">No master data found</Text></Table.Td></Table.Tr>}
                        </Table.Tbody>
                    </Table>
                </Paper>
            ) : (
                <Paper withBorder p="xl" radius="md">
                    <Group justify="space-between" mb="md">
                        <Title order={4}>{editingItem ? "Edit Master Data" : "Add Master Data"}</Title>
                        <Button variant="subtle" color="gray" leftSection={<IconArrowLeft size={16} />} onClick={() => setOpened(false)}>
                            Back to List
                        </Button>
                    </Group>
                    <form onSubmit={form.onSubmit(handleSubmit)}>
                        <Stack maxW={600}>
                            <TextInput label="Category" placeholder="e.g. units, currency" {...form.getInputProps('category')} required />
                            <TextInput label="Key" placeholder="e.g. CM, USD" {...form.getInputProps('masterKey')} required />
                            <TextInput label="Value" placeholder="e.g. Centimeter, US Dollar" {...form.getInputProps('masterValue')} required />
                            <Select
                                label="Status"
                                data={[
                                    { value: '01', label: 'Active' },
                                    { value: '00', label: 'In-Active' }
                                ]}
                                {...form.getInputProps('status')}
                            />
                            <Group justify="flex-end" mt="md">
                                <Button variant="outline" color="gray" onClick={() => setOpened(false)}>Cancel</Button>
                                <Button type="submit">
                                    {editingItem ? "Update" : "Save"}
                                </Button>
                            </Group>
                        </Stack>
                    </form>
                </Paper>
            )}
        </Box>
    );
};

export default MasterData;
