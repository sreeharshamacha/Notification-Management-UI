import React from 'react';
import { Menu, Button, Group, Tooltip } from '@mantine/core';
import { IconVariable, IconRepeat, IconTable } from '@tabler/icons-react';
import { Editor } from '@tiptap/react';

export const PlaceholderToolbar = ({ editor, dataSchema }) => {
    if (!editor) return null;

    const insertVariable = (variable) => {
        editor.chain().focus().insertContent(`${"$"}{${variable}}`).run();
    };

    const insertLoop = (listName) => {
        const loopStart = `<tr th:each="item : ${"$"}{${listName}}">`;
        const loopEnd = `</tr>`;
        editor.chain().focus().insertContent(
            `<table style="border-collapse:collapse;width:100%;border:1px solid #000000;table-layout:fixed;">` +
            `<tbody>${loopStart}<td style="border:1px solid #000000;padding:10px;">\${item}</td>${loopEnd}</tbody>` +
            `</table><p></p>`
        ).run();
    };

    const insertTable = () => {
        editor.chain().focus().insertContent(
            `<table style="border-collapse:collapse;width:100%;border:1px solid #000000;table-layout:fixed;">` +
            `<thead><tr style="background-color:#f8f9fa;">` +
            `<th style="border:1px solid #000000;padding:10px;text-align:left;font-weight:600;">Header 1</th>` +
            `<th style="border:1px solid #000000;padding:10px;text-align:left;font-weight:600;">Header 2</th>` +
            `<th style="border:1px solid #000000;padding:10px;text-align:left;font-weight:600;">Header 3</th>` +
            `</tr></thead>` +
            `<tbody>` +
            `<tr>` +
            `<td style="border:1px solid #000000;padding:10px;">Data 1</td>` +
            `<td style="border:1px solid #000000;padding:10px;">Data 2</td>` +
            `<td style="border:1px solid #000000;padding:10px;">Data 3</td>` +
            `</tr>` +
            `<tr>` +
            `<td style="border:1px solid #000000;padding:10px;">Data 4</td>` +
            `<td style="border:1px solid #000000;padding:10px;">Data 5</td>` +
            `<td style="border:1px solid #000000;padding:10px;">Data 6</td>` +
            `</tr>` +
            `</tbody>` +
            `</table><p></p>`
        ).run();
    };

    const renderVariables = (schema, prefix = '') => {
        return Object.keys(schema).map((key) => {
            const fullKey = prefix ? `${prefix}.${key}` : key;
            if (typeof schema[key] === 'object' && !Array.isArray(schema[key])) {
                return (
                    <Menu.Item key={fullKey} onClick={() => insertVariable(fullKey)}>
                        {fullKey}
                    </Menu.Item>
                );
            }
            return (
                <Menu.Item key={fullKey} onClick={() => insertVariable(fullKey)}>
                    {fullKey}
                </Menu.Item>
            );
        });
    };

    const renderLoops = (schema, prefix = '') => {
        return Object.keys(schema)
            .filter((key) => Array.isArray(schema[key]))
            .map((key) => {
                const fullKey = prefix ? `${prefix}.${key}` : key;
                return (
                    <Menu.Item key={fullKey} onClick={() => insertLoop(fullKey)}>
                        Loop over {fullKey}
                    </Menu.Item>
                );
            });
    };

    return (
        <Group gap="xs" mb="xs">
            <Menu shadow="md" width={200}>
                <Menu.Target>
                    <Button variant="outline" size="xs" leftSection={<IconVariable size={14} />}>
                        Insert Variable
                    </Button>
                </Menu.Target>
                <Menu.Dropdown>
                    <Menu.Label>Available Variables</Menu.Label>
                    {renderVariables(dataSchema)}
                </Menu.Dropdown>
            </Menu>

            <Menu shadow="md" width={200}>
                <Menu.Target>
                    <Button variant="outline" size="xs" leftSection={<IconRepeat size={14} />}>
                        Insert Loop
                    </Button>
                </Menu.Target>
                <Menu.Dropdown>
                    <Menu.Label>Collections</Menu.Label>
                    {renderLoops(dataSchema)}
                </Menu.Dropdown>
            </Menu>

            <Tooltip label="Insert 3x3 Table">
                <Button variant="outline" size="xs" onClick={insertTable} leftSection={<IconTable size={14} />}>
                    Table
                </Button>
            </Tooltip>
        </Group>
    );
};
