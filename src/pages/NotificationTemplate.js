import React, { useEffect, useState } from 'react';
import {
    Title, Text, Button, Table, ActionIcon, Group,
    TextInput, Select, Stack, Paper, Box
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconTrash, IconPlus } from '@tabler/icons-react';
import { templateService, onboardingService, channelService, masterDataService } from '../services/api';
import TemplateContentEditor from '../components/TemplateContentEditor';

const NotificationTemplate = () => {
    const [templates, setTemplates] = useState([]);
    const [apps, setApps] = useState([]);
    const [channels, setChannels] = useState([]);
    const [categories, setCategories] = useState([]);
    const [opened, setOpened] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [dataSchema, setDataSchema] = useState({});

    const form = useForm({
        initialValues: {
            templateName: '',
            templateCode: '',
            applicationId: '',
            applicationCode: '',
            channelId: '',
            subject: '',
            masterDataCategory: '',
            content: '',
            logo: '',
            banner: '',
            status: '01',
        },
        validate: {
            templateName: (value) => (value.length < 2 ? 'Required' : null),
            templateCode: (value) => (value.length < 2 ? 'Required' : null),
            applicationId: (value) => (!value ? 'Required' : null),
            channelId: (value) => (!value ? 'Required' : null),
        },
    });

    const fetchData = async () => {
        try {
            const [tRes, aRes, cRes, catRes] = await Promise.all([
                templateService.list(),
                onboardingService.list(),
                channelService.list(),
                masterDataService.listCategories()
            ]);
            setTemplates(tRes.data.data);
            setApps(aRes.data.data
                .filter(app => app.status === '01')
                .map(app => ({ value: app.applicationId, label: app.applicationName, code: app.applicationCode })));
            setChannels(cRes.data.data.map(ch => ({ value: ch.channelId.toString(), label: ch.channelType })));
            setCategories(catRes.data.data.map(cat => ({ value: cat, label: cat })));
        } catch (error) {
            notifications.show({ title: 'Error', message: 'Failed to fetch data', color: 'red' });
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchCategoryData = async (category) => {
        if (!category) {
            setDataSchema({});
            return;
        }
        try {
            const response = await masterDataService.getByCategory(category);
            const items = response.data.data;
            const schema = {};
            const loops = {};

            items.forEach(item => {
                if (item.masterKey.toLowerCase().endsWith('list')) {
                    loops[item.masterKey] = [{ [item.masterKey.replace(/list$/i, 'Item')]: item.masterValue }];
                } else {
                    schema[item.masterKey] = item.masterValue;
                }
            });

            setDataSchema({ ...schema, ...loops });
        } catch (error) {
            notifications.show({ title: 'Error', message: 'Failed to fetch category data', color: 'red' });
        }
    };

    const handleCategoryChange = (val) => {
        form.setFieldValue('masterDataCategory', val);
        fetchCategoryData(val);
    };

    const handleCreate = () => {
        setEditingTemplate(null);
        form.reset();
        setDataSchema({});
        setOpened(true);
    };

    const handleEdit = (tmpl) => {
        setEditingTemplate(tmpl);
        form.setValues({
            templateName: tmpl.templateName,
            templateCode: tmpl.templateCode,
            applicationId: tmpl.applicationId,
            applicationCode: tmpl.applicationCode,
            channelId: tmpl.channelId?.toString(),
            subject: tmpl.subject,
            masterDataCategory: tmpl.masterDataCategory || '',
            content: tmpl.content ? atob(tmpl.content) : '',
            logo: tmpl.logo,
            banner: tmpl.banner,
            status: tmpl.status,
        });
        if (tmpl.masterDataCategory) {
            fetchCategoryData(tmpl.masterDataCategory);
        } else {
            setDataSchema({});
        }
        setOpened(true);
    };

    const handleSubmit = async (values) => {
        try {
            const selectedApp = apps.find(a => a.value === values.applicationId);
            const payload = {
                ...values,
                applicationCode: selectedApp?.code,
                channelId: parseInt(values.channelId),
                content: btoa(values.content),
            };

            if (editingTemplate) {
                await templateService.update({ ...payload, templateId: editingTemplate.templateId });
                notifications.show({ title: 'Success', message: 'Template updated successfully', color: 'green' });
            } else {
                await templateService.create(payload);
                notifications.show({ title: 'Success', message: 'Template created successfully', color: 'green' });
            }
            setOpened(false);
            fetchData();
        } catch (error) {
            notifications.show({ title: 'Error', message: 'Failed to save template', color: 'red' });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this template?')) {
            try {
                await templateService.delete(id);
                notifications.show({ title: 'Success', message: 'Template deleted successfully', color: 'green' });
                fetchData();
            } catch (error) {
                notifications.show({ title: 'Error', message: 'Failed to delete template', color: 'red' });
            }
        }
    };

    const selectedChannel = channels.find(c => c.value === form.values.channelId);
    const isEmail = selectedChannel?.label === 'EMAIL';

    const rows = templates.map((tmpl) => (
        <Table.Tr key={tmpl.templateId}>
            <Table.Td>{tmpl.templateName}</Table.Td>
            <Table.Td>{tmpl.templateCode}</Table.Td>
            <Table.Td>{tmpl.applicationCode}</Table.Td>
            <Table.Td>{tmpl.channelType}</Table.Td>
            <Table.Td>{tmpl.subject}</Table.Td>
            <Table.Td>{tmpl.status === '01' ? 'Active' : 'In-Active'}</Table.Td>
            <Table.Td>
                <Group gap="xs">
                    <ActionIcon color="blue" variant="subtle" onClick={() => handleEdit(tmpl)}>
                        <IconEdit size={16} />
                    </ActionIcon>
                    <ActionIcon color="red" variant="subtle" onClick={() => handleDelete(tmpl.templateId)}>
                        <IconTrash size={16} />
                    </ActionIcon>
                </Group>
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <Box>
            <Group justify="space-between" mb="lg">
                <Title order={2}>Notification Templates</Title>
                {!opened && (
                    <Button leftSection={<IconPlus size={16} />} onClick={handleCreate}>
                        Create Template
                    </Button>
                )}
            </Group>

            {!opened ? (
                <Paper withBorder p="md" radius="md">
                    <Table verticalSpacing="sm">
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Template Name</Table.Th>
                                <Table.Th>Template Code</Table.Th>
                                <Table.Th>App Code</Table.Th>
                                <Table.Th>Channel</Table.Th>
                                <Table.Th>Subject</Table.Th>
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
                        <Title order={4}>{editingTemplate ? "Edit Template" : "Create Template"}</Title>
                        <Button variant="subtle" color="gray" onClick={() => setOpened(false)}>Back to List</Button>
                    </Group>
                    <form onSubmit={form.onSubmit(handleSubmit)}>
                        <Stack>
                            <Group grow>
                                <Select
                                    label="Application Name"
                                    placeholder="Select application"
                                    data={apps}
                                    {...form.getInputProps('applicationId')}
                                    required
                                />
                                <TextInput label="Template Name" placeholder="Enter name" {...form.getInputProps('templateName')} required />
                                <TextInput label="Template Code" placeholder="Enter code" {...form.getInputProps('templateCode')} required />
                            </Group>

                            <Group grow>
                                <Select
                                    label="Channel Type"
                                    placeholder="Select channel"
                                    data={channels}
                                    {...form.getInputProps('channelId')}
                                    required
                                />
                                <Select
                                    label="Master Data Category"
                                    placeholder="Select category"
                                    data={categories}
                                    value={form.values.masterDataCategory}
                                    onChange={handleCategoryChange}
                                    clearable
                                />
                            </Group>

                            <TextInput
                                label={isEmail ? "Subject Line" : "Subject"}
                                placeholder={isEmail ? "The catchy headline..." : "Enter subject"}
                                {...form.getInputProps('subject')}
                            />

                            <TemplateContentEditor
                                label="Template Content (HTML/Thymeleaf)"
                                value={form.values.content}
                                onChange={(html) => form.setFieldValue('content', html)}
                                dataSchema={dataSchema}
                                layout={isEmail ? 'horizontal' : 'vertical'}
                            />

                            <Group grow>
                                <TextInput label="Logo URL" placeholder="https://..." {...form.getInputProps('logo')} />
                                <TextInput label="Banner URL" placeholder="https://..." {...form.getInputProps('banner')} />
                            </Group>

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
                                    {editingTemplate ? "Update" : "Save"}
                                </Button>
                            </Group>
                        </Stack>
                    </form>
                </Paper>
            )}
        </Box>
    );
};

export default NotificationTemplate;
