import React, { useMemo, useState } from 'react';
import { RichTextEditor, Link } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import Highlight from '@tiptap/extension-highlight';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Superscript from '@tiptap/extension-superscript';
import SubScript from '@tiptap/extension-subscript';
import { Box, Paper, Title, Grid, ScrollArea, LoadingOverlay, Text, Input, Stack, Button, Group, Menu, SegmentedControl, Code, Center, Modal, NumberInput, TextInput } from '@mantine/core';
import { PlaceholderToolbar } from './PlaceholderToolbar';
import { useThymeleafPreview } from '../hooks/useThymeleafPreview';
import { IconTemplate, IconEye, IconCode, IconTable, IconTablePlus } from '@tabler/icons-react';
import { Extension } from '@tiptap/core';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';

const ThymeleafAttributes = Extension.create({
    name: 'thymeleafAttributes',
    addGlobalAttributes() {
        return [
            {
                types: ['heading', 'paragraph', 'span', 'div', 'table', 'tr', 'td', 'th', 'image'],
                attributes: {
                    'th:text': { default: null },
                    'th:each': { default: null },
                    'th:if': { default: null },
                    'th:unless': { default: null },
                    'th:src': { default: null },
                    'th:href': { default: null },
                    'th:value': { default: null },
                    'th:field': { default: null },
                    'th:object': { default: null },
                },
            },
        ];
    },
});

const CenterInline = ({ children }) => (
    <Center style={{ display: 'inline-flex', gap: '4px' }}>
        {children}
    </Center>
);

const SAMPLES = {
    'Welcome Email': `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
      <h2 style="color: #2c3e50;">Welcome, \${user.name}!</h2>
      <p>We are excited to have you on board with <strong>\${applicationCode}</strong>.</p>
      <p>Your journey starts here. Feel free to explore our features.</p>
      <hr/>
      <p style="font-size: 12px; color: #7f8c8d;">© 2026 Notification Service</p>
    </div>`,
    'Order Confirmation': `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #27ae60;">Order Confirmed!</h2>
      <p>Hello \${user.name}, your order <strong>#\${order.id}</strong> has been placed successfully.</p>
      <table border="1" style="width: 100%; border-collapse: collapse; margin-top: 10px;">
        <thead>
          <tr style="background: #f1f1f1;"><th>Item</th><th>Price</th></tr>
        </thead>
        <tbody>
          <tr th:each="item : \${items}">
            <td th:text="\${item.name}">Item Name</td>
            <td th:text="\${item.val}">$0.00</td>
          </tr>
        </tbody>
      </table>
      <p style="margin-top: 10px;">Total: <strong>\${order.total}</strong></p>
    </div>`
};

const TemplateContentEditor = ({ value, onChange, dataSchema, label, layout = 'horizontal' }) => {
    const [previewMode, setPreviewMode] = useState('rendered');
    const [isTableModalOpen, setIsTableModalOpen] = useState(false);
    const [tableCols, setTableCols] = useState(3);
    const [listObjectName, setListObjectName] = useState('items');

    // Default iteration variable name as 'item' for all lists
    const itemVarName = 'item';

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            Link,
            Superscript,
            SubScript,
            Highlight,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            ThymeleafAttributes,
            Table.configure({ resizable: true, HTMLAttributes: { style: 'border-collapse: collapse; width: 100%; border: 1px solid #000000; table-layout: fixed;' } }),
            TableRow,
            TableHeader.configure({ HTMLAttributes: { style: 'border: 1px solid #000000; padding: 10px; background-color: #f8f9fa; text-align: left; font-weight: 600;' } }),
            TableCell.configure({ HTMLAttributes: { style: 'border: 1px solid #000000; padding: 10px;' } }),
        ],
        content: value,
        onUpdate({ editor }) {
            onChange(editor.getHTML());
        },
    });

    // Update editor content when value changes externally (e.g. handleEdit)
    React.useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value);
        }
    }, [value, editor]);

    const handleSampleSelect = (html) => {
        editor?.commands.setContent(html);
        onChange(html);
    };

    const insertTable = () => {
        if (!editor) return;
        
        let theadCells = '';
        let tbodyCells = '';
        for (let i = 0; i < tableCols; i++) {
            theadCells += `<th style="border:1px solid #000000;padding:10px;background-color:#f8f9fa;text-align:left;font-weight:600;">Header ${i + 1}</th>`;
            tbodyCells += `<td style="border:1px solid #000000;padding:10px;">\${${itemVarName}.field${i + 1}}</td>`;
        }

        const tableHTML = `<table style="border-collapse:collapse;width:100%;border:1px solid #000000;table-layout:fixed;">` +
            `<thead><tr style="background-color:#f8f9fa;">${theadCells}</tr></thead>` +
            `<tbody><tr th:each="${itemVarName}:\${${listObjectName}}">${tbodyCells}</tr></tbody>` +
            `</table><p></p>`;

        editor.commands.insertContent(tableHTML);
        setIsTableModalOpen(false);
    };

    // Generate mock data based on schema for preview
    const mockData = useMemo(() => {
        const generateMock = (schema) => {
            const mock = {};
            Object.keys(schema).forEach((key) => {
                if (Array.isArray(schema[key])) {
                    // Generate a list of 2 items for preview
                    const itemPattern = schema[key][0];
                    mock[key] = [
                        Object.keys(itemPattern).reduce((obj, k) => ({ ...obj, [k]: `${itemPattern[k]} (A)` }), {}),
                        Object.keys(itemPattern).reduce((obj, k) => ({ ...obj, [k]: `${itemPattern[k]} (B)` }), {}),
                    ];
                } else if (typeof schema[key] === 'object' && schema[key] !== null) {
                    mock[key] = generateMock(schema[key]);
                } else {
                    mock[key] = schema[key] || `[${key}]`;
                }
            });
            return mock;
        };
        return generateMock(dataSchema);
    }, [dataSchema]);

    const { preview, loading, error } = useThymeleafPreview(value, mockData);

    const isHorizontal = true; // Force side-by-side as requested

    return (
        <Stack gap="xs">
            <Modal opened={isTableModalOpen} onClose={() => setIsTableModalOpen(false)} title="Insert Dynamic Table">
                <Stack>
                    <NumberInput
                        label="Number of Columns"
                        value={tableCols}
                        onChange={setTableCols}
                        min={1}
                        max={10}
                    />
                    <TextInput
                        label="List Object Name (Thymeleaf Collection)"
                        description="The collection variable name (e.g., 'users')"
                        value={listObjectName}
                        onChange={(e) => setListObjectName(e.currentTarget.value)}
                    />
                    <Button onClick={insertTable} leftSection={<IconTablePlus size={16} />}>Insert Table</Button>
                </Stack>
            </Modal>

            {/* Custom CSS to guarantee that tables have beautifully separated columns and rows with dark borders inside the editor and preview */}
            <style>{`
                .ProseMirror table,
                .tiptap table,
                .preview-content table,
                .mantine-RichTextEditor-content table {
                    border-collapse: collapse !important;
                    table-layout: fixed !important;
                    width: 100% !important;
                    margin: 12px 0 !important;
                    border: 1px solid #000000 !important;
                }
                .ProseMirror td,
                .ProseMirror th,
                .tiptap td,
                .tiptap th,
                .preview-content td,
                .preview-content th,
                .mantine-RichTextEditor-content td,
                .mantine-RichTextEditor-content th {
                    border: 1px solid #000000 !important;
                    padding: 10px !important;
                    text-align: left !important;
                    vertical-align: middle !important;
                }
                .ProseMirror th,
                .tiptap th,
                .preview-content th,
                .mantine-RichTextEditor-content th {
                    background-color: #f8f9fa !important;
                    font-weight: 600 !important;
                }
            `}</style>

            <Group justify="space-between" align="flex-end">
                {label && <Input.Label>{label}</Input.Label>}
                <Menu shadow="md" width={200}>
                    <Menu.Target>
                        <Button variant="light" size="xs" leftSection={<IconTemplate size={14} />}>
                            Load Sample Template
                        </Button>
                    </Menu.Target>
                    <Menu.Dropdown>
                        <Menu.Label>Samples</Menu.Label>
                        {Object.keys(SAMPLES).map(name => (
                            <Menu.Item key={name} onClick={() => handleSampleSelect(SAMPLES[name])}>
                                {name}
                            </Menu.Item>
                        ))}
                    </Menu.Dropdown>
                </Menu>
            </Group>

            <Grid gutter="md">
                <Grid.Col span={isHorizontal ? { base: 12, md: 6 } : 12}>
                    <Paper withBorder p="xs" radius="md">
                        <PlaceholderToolbar editor={editor} dataSchema={dataSchema} />
                        <RichTextEditor 
                            editor={editor}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                height: isHorizontal ? 500 : 300,
                                overflow: 'hidden'
                            }}
                        >
                            <RichTextEditor.Toolbar>
                                <RichTextEditor.ControlsGroup>
                                    <RichTextEditor.Bold />
                                    <RichTextEditor.Italic />
                                    <RichTextEditor.Underline />
                                    <RichTextEditor.Strikethrough />
                                    <RichTextEditor.ClearFormatting />
                                    <RichTextEditor.Highlight />
                                    <RichTextEditor.Code />
                                </RichTextEditor.ControlsGroup>

                                <RichTextEditor.ControlsGroup>
                                    <RichTextEditor.H1 />
                                    <RichTextEditor.H2 />
                                    <RichTextEditor.H3 />
                                    <RichTextEditor.H4 />
                                </RichTextEditor.ControlsGroup>

                                <RichTextEditor.ControlsGroup>
                                    <RichTextEditor.Blockquote />
                                    <RichTextEditor.Hr />
                                    <RichTextEditor.BulletList />
                                    <RichTextEditor.OrderedList />
                                    <RichTextEditor.Subscript />
                                    <RichTextEditor.Superscript />
                                </RichTextEditor.ControlsGroup>

                                <RichTextEditor.ControlsGroup>
                                    <RichTextEditor.Control
                                        onClick={() => setIsTableModalOpen(true)}
                                        aria-label="Insert Table"
                                        title="Insert Table"
                                    >
                                        <IconTable stroke={1.5} size="1rem" />
                                    </RichTextEditor.Control>
                                </RichTextEditor.ControlsGroup>

                                <RichTextEditor.ControlsGroup>
                                    <RichTextEditor.Link />
                                    <RichTextEditor.Unlink />
                                </RichTextEditor.ControlsGroup>

                                <RichTextEditor.ControlsGroup>
                                    <RichTextEditor.AlignLeft />
                                    <RichTextEditor.AlignCenter />
                                    <RichTextEditor.AlignJustify />
                                    <RichTextEditor.AlignRight />
                                </RichTextEditor.ControlsGroup>
                            </RichTextEditor.Toolbar>

                            <ScrollArea style={{ flex: 1 }} offsetScrollbars>
                                <RichTextEditor.Content />
                            </ScrollArea>
                        </RichTextEditor>
                    </Paper>
                </Grid.Col>

                <Grid.Col span={isHorizontal ? { base: 12, md: 6 } : 12}>
                    <Paper withBorder p="md" radius="md" h={isHorizontal ? 500 : 400} pos="relative" bg="gray.0">
                        <LoadingOverlay visible={loading} zIndex={10} overlayProps={{ blur: 2 }} />
                        <Group justify="space-between" mb="sm">
                            <Title order={5} c="dimmed">Live Preview (Mock Data)</Title>
                            <SegmentedControl
                                size="xs"
                                value={previewMode}
                                onChange={setPreviewMode}
                                data={[
                                    { label: <CenterInline><IconEye size={14} /> Preview</CenterInline>, value: 'rendered' },
                                    { label: <CenterInline><IconCode size={14} /> HTML Code</CenterInline>, value: 'code' },
                                ]}
                            />
                        </Group>

                        <ScrollArea h={isHorizontal ? 440 : 340} offsetScrollbars>
                            {error ? (
                                <Box p="md" bg="red.0" c="red.7" style={{ borderRadius: '4px' }}>
                                    <Text size="sm" fw={700}>Thymeleaf Error:</Text>
                                    <Text size="xs" style={{ whiteSpace: 'pre-wrap' }}>{error}</Text>
                                </Box>
                            ) : previewMode === 'code' ? (
                                <Code block p="md" style={{ background: 'transparent' }}>
                                    {preview}
                                </Code>
                            ) : (
                                <Box
                                    className="preview-content"
                                    dangerouslySetInnerHTML={{ __html: preview }}
                                    style={{ minHeight: '100%' }}
                                />
                            )}
                        </ScrollArea>
                    </Paper>
                </Grid.Col>
            </Grid>
        </Stack>
    );
};

export default TemplateContentEditor;
