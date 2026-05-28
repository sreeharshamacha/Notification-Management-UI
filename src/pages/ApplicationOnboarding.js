import React, { useEffect, useState } from 'react';
import {
    Title, Text, Button, Table, ActionIcon, Group,
    Modal, TextInput, Select, Stack, Paper, Box
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconTrash, IconPlus } from '@tabler/icons-react';
import { onboardingService } from '../services/api';

const ApplicationOnboarding = () => {
    const [applications, setApplications] = useState([]);
    const [opened, setOpened] = useState(false);
    const [editingApp, setEditingApp] = useState(null);

    const form = useForm({
        initialValues: {
            applicationName: '',
            applicationCode: '',
            applicationDepartment: '',
            applicationOwner: '',
            applicationEmail: '',
            status: '01',
        },
        validate: {
            applicationName: (value) => (value.length < 2 ? 'Name too short' : null),
            applicationCode: (value) => (value.length < 2 ? 'Code too short' : null),
            applicationDepartment: (value) => /^[a-zA-Z0-9 ]*$/.test(value) ? null : 'No special characters allowed',
            applicationOwner: (value) => /^[a-zA-Z0-9 ]*$/.test(value) ? null : 'No special characters allowed',
            applicationEmail: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
        },
    });

    const fetchApplications = async () => {
        try {
            const response = await onboardingService.list();
            setApplications(response.data.data);
        } catch (error) {
            notifications.show({ title: 'Error', message: 'Failed to fetch applications', color: 'red' });
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleCreate = () => {
        setEditingApp(null);
        form.reset();
        setOpened(true);
    };

    const handleEdit = (app) => {
        setEditingApp(app);
        form.setValues({
            applicationName: app.applicationName,
            applicationCode: app.applicationCode,
            applicationDepartment: app.applicationDepartment,
            applicationOwner: app.applicationOwner,
            applicationEmail: app.applicationEmail,
            status: app.status,
        });
        setOpened(true);
    };

    const handleSubmit = async (values) => {
        try {
            if (editingApp) {
                await onboardingService.edit({ ...values, applicationId: editingApp.applicationId });
                notifications.show({ title: 'Success', message: 'Application updated successfully', color: 'green' });
            } else {
                await onboardingService.add(values);
                notifications.show({ title: 'Success', message: 'Application added successfully', color: 'green' });
            }
            setOpened(false);
            fetchApplications();
        } catch (error) {
            notifications.show({ title: 'Error', message: 'Failed to save application', color: 'red' });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this application?')) {
            try {
                await onboardingService.delete({ applicationId: id });
                notifications.show({ title: 'Success', message: 'Application deleted successfully', color: 'green' });
                fetchApplications();
            } catch (error) {
                notifications.show({ title: 'Error', message: 'Failed to delete application', color: 'red' });
            }
        }
    };

    const rows = applications.map((app) => (
        <Table.Tr key={app.applicationId}>
            <Table.Td>{app.applicationName}</Table.Td>
            <Table.Td>{app.applicationCode}</Table.Td>
            <Table.Td>{app.applicationDepartment}</Table.Td>
            <Table.Td>{app.applicationOwner}</Table.Td>
            <Table.Td>{app.applicationEmail}</Table.Td>
            <Table.Td>{app.status === '01' ? 'Active' : 'In-Active'}</Table.Td>
            <Table.Td>
                <Group gap="xs">
                    <ActionIcon color="blue" variant="subtle" onClick={() => handleEdit(app)}>
                        <IconEdit size={16} />
                    </ActionIcon>
                    <ActionIcon color="red" variant="subtle" onClick={() => handleDelete(app.applicationId)}>
                        <IconTrash size={16} />
                    </ActionIcon>
                </Group>
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <Box>
            <Group justify="space-between" mb="lg">
                <Title order={2}>Application Onboarding</Title>
                {!opened && (
                    <Button leftSection={<IconPlus size={16} />} onClick={handleCreate}>
                        Add Application
                    </Button>
                )}
            </Group>

            {!opened ? (
                <Paper withBorder p="md" radius="md">
                    <Table verticalSpacing="sm">
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Name</Table.Th>
                                <Table.Th>Code</Table.Th>
                                <Table.Th>Department</Table.Th>
                                <Table.Th>Owner</Table.Th>
                                <Table.Th>DL (Email)</Table.Th>
                                <Table.Th>Status</Table.Th>
                                <Table.Th>Actions</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>{rows}</Table.Tbody>
                    </Table>
                </Paper>
            ) : (
                <Paper withBorder p="xl" radius="md">
                    <Group justify="space-between" mb="md">
                        <Title order={4}>{editingApp ? "Edit Application" : "Add Application"}</Title>
                        <Button variant="subtle" color="gray" onClick={() => setOpened(false)}>Back to List</Button>
                    </Group>
                    <form onSubmit={form.onSubmit(handleSubmit)}>
                        <Stack maxW={600}>
                            <TextInput label="Application Name" placeholder="Enter name" {...form.getInputProps('applicationName')} required />
                            <TextInput label="Application Code" placeholder="Enter code" {...form.getInputProps('applicationCode')} required />
                            <TextInput label="Department" placeholder="Enter department" {...form.getInputProps('applicationDepartment')} />
                            <TextInput label="Application Owner" placeholder="Enter owner" {...form.getInputProps('applicationOwner')} />
                            <TextInput label="Application DL (Email)" placeholder="Enter email" {...form.getInputProps('applicationEmail')} required />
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
                                    {editingApp ? "Update" : "Save"}
                                </Button>
                            </Group>
                        </Stack>
                    </form>
                </Paper>
            )}
        </Box>
    );
};

export default ApplicationOnboarding;
