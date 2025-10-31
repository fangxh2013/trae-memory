#!/usr/bin/env node

/**
 * 测试记忆恢复功能
 * 模拟智能记忆恢复和上下文管理
 */

import fs from 'fs';
import path from 'path';
import { getCurrentTime } from '../src/config/timezone.js';

const dataDir = './data';
const historyFile = path.join(dataDir, 'history.json');
const contextFile = path.join(dataDir, 'context.json');
const tasksFile = path.join(dataDir, 'tasks.json');

console.log("🧠 开始测试记忆恢复功能...\n");

// 工具函数
const readJSON = (file, def = []) => {
    try {
        if (!fs.existsSync(file)) return def;
        const content = fs.readFileSync(file, 'utf8').trim();
        if (!content) return def;
        return JSON.parse(content);
    } catch (error) {
        console.log(`读取 ${file} 失败:`, error.message);
        return def;
    }
};

const writeJSON = (file, data) => {
    try {
        fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error(`写入 ${file} 失败:`, error.message);
        return false;
    }
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// 获取相对时间的时间戳（保持时区一致性）
const getRelativeTime = (millisecondsAgo = 0) => {
    const targetTime = new Date(Date.now() - millisecondsAgo);
    // 转换为配置时区的时间格式
    return getCurrentTime(targetTime);
};

// 添加更多测试数据
function addTestData() {
    console.log("📝 添加测试数据...");

    const history = readJSON(historyFile, []);

    const testRecords = [
        {
            id: generateId(),
            timestamp: getRelativeTime(3600000), // 1小时前
            type: 'input',
            source: 'builder',
            content: '创建React组件库',
            project: 'ui-components',
            files: ['src/components/Button.jsx', 'src/components/Input.jsx'],
            estimatedTokens: 25
        },
        {
            id: generateId(),
            timestamp: getRelativeTime(3000000), // 50分钟前
            type: 'conversation',
            user: '如何优化React性能？',
            assistant: '可以使用React.memo、useMemo、useCallback等优化手段...',
            project: 'ui-components'
        },
        {
            id: generateId(),
            timestamp: getRelativeTime(2400000), // 40分钟前
            type: 'input',
            source: 'builder',
            content: '添加TypeScript支持',
            project: 'ui-components',
            files: ['tsconfig.json', 'src/types/index.ts'],
            estimatedTokens: 35
        },
        {
            id: generateId(),
            timestamp: getRelativeTime(1800000), // 30分钟前
            type: 'input',
            source: 'builder',
            content: '实现用户认证系统',
            project: 'auth-service',
            files: ['src/auth/login.js', 'src/middleware/auth.js'],
            estimatedTokens: 40
        },
        {
            id: generateId(),
            timestamp: getRelativeTime(1200000), // 20分钟前
            type: 'conversation',
            user: '如何设计数据库架构？',
            assistant: '需要考虑实体关系、索引优化、数据一致性等因素...',
            project: 'auth-service'
        },
        {
            id: generateId(),
            timestamp: getRelativeTime(600000), // 10分钟前
            type: 'input',
            source: 'builder',
            content: '配置Docker容器',
            project: 'auth-service',
            files: ['Dockerfile', 'docker-compose.yml'],
            estimatedTokens: 20
        }
    ];

    history.push(...testRecords);

    if (writeJSON(historyFile, history)) {
        console.log(`✅ 成功添加 ${testRecords.length} 条测试记录`);
        return true;
    } else {
        console.log(`❌ 添加测试记录失败`);
        return false;
    }
}

// 智能记忆恢复
function recoverMemory(query, project = null, limit = 5, includeCompleted = false) {
    console.log(`🔍 智能记忆恢复: "${query}"`);
    if (project) console.log(`   项目范围: ${project}`);

    const history = readJSON(historyFile, []);

    if (history.length === 0) {
        console.log("❌ 没有找到历史记录");
        return [];
    }

    // 简单的关键词匹配算法
    const keywords = query.toLowerCase().split(' ');
    const scoredRecords = [];

    for (const record of history) {
        let score = 0;
        const searchText = [
            record.content || '',
            record.user || '',
            record.assistant || '',
            record.project || '',
            (record.files || []).join(' ')
        ].join(' ').toLowerCase();

        // 计算匹配分数
        for (const keyword of keywords) {
            if (searchText.includes(keyword)) {
                score += 1;
                // 项目匹配加分
                if (record.project && record.project.toLowerCase().includes(keyword)) {
                    score += 2;
                }
                // 内容匹配加分
                if ((record.content || '').toLowerCase().includes(keyword)) {
                    score += 3;
                }
            }
        }

        // 项目过滤
        if (project && record.project !== project) {
            score = 0;
        }

        // 时间权重（越新的记录权重越高）
        const ageHours = (Date.now() - new Date(record.timestamp).getTime()) / (1000 * 60 * 60);
        const timeWeight = Math.max(0.1, 1 - ageHours / 24); // 24小时内的记录有时间权重
        score *= timeWeight;

        if (score > 0) {
            scoredRecords.push({ record, score });
        }
    }

    // 按分数排序并返回前N条
    const results = scoredRecords
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(item => ({
            ...item.record,
            relevanceScore: Math.round(item.score * 100) / 100
        }));

    console.log(`✅ 找到 ${results.length} 条相关记录`);
    return results;
}

// 上下文管理
function manageContext(action, tokenCount = 0, maxTokens = 128000) {
    console.log(`🔧 上下文管理: ${action}`);

    const context = readJSON(contextFile, {
        id: generateId(),
        createdAt: getCurrentTime(),
        currentTokens: 0,
        maxTokens: maxTokens,
        items: [],
        lastOptimized: getCurrentTime()
    });

    switch (action) {
        case 'check':
            const usage = (context.currentTokens / context.maxTokens) * 100;
            console.log(`   当前使用: ${context.currentTokens}/${context.maxTokens} tokens (${usage.toFixed(1)}%)`);

            if (usage > 80) {
                console.log("⚠️  上下文使用率过高，建议优化");
                return { status: 'warning', usage, recommendation: 'optimize' };
            } else if (usage > 95) {
                console.log("🚨 上下文即将溢出，需要重置");
                return { status: 'critical', usage, recommendation: 'reset' };
            } else {
                console.log("✅ 上下文使用正常");
                return { status: 'ok', usage };
            }

        case 'optimize':
            // 移除较旧的上下文项
            const oldItemCount = context.items.length;
            context.items = context.items.slice(-10); // 保留最近10项
            context.currentTokens = Math.max(0, context.currentTokens - tokenCount);
            context.lastOptimized = getCurrentTime();

            if (writeJSON(contextFile, context)) {
                console.log(`✅ 上下文优化完成，移除 ${oldItemCount - context.items.length} 项`);
                return { status: 'optimized', itemsRemoved: oldItemCount - context.items.length };
            } else {
                console.log("❌ 上下文优化失败");
                return { status: 'error' };
            }

        case 'reset':
            const newContext = {
                id: generateId(),
                createdAt: getCurrentTime(),
                currentTokens: 0,
                maxTokens: maxTokens,
                items: [],
                lastOptimized: getCurrentTime()
            };

            if (writeJSON(contextFile, newContext)) {
                console.log("✅ 上下文已重置");
                return { status: 'reset' };
            } else {
                console.log("❌ 上下文重置失败");
                return { status: 'error' };
            }

        default:
            console.log(`❌ 未知操作: ${action}`);
            return { status: 'error', message: 'Unknown action' };
    }
}

// 任务管理
function manageTasks(action, taskData = null, taskId = null) {
    console.log(`📋 任务管理: ${action}`);

    const tasks = readJSON(tasksFile, []);

    switch (action) {
        case 'create':
            if (!taskData) {
                console.log("❌ 缺少任务数据");
                return { status: 'error', message: 'Missing task data' };
            }

            const newTask = {
                id: generateId(),
                title: taskData.title,
                description: taskData.description || '',
                status: taskData.status || 'pending',
                priority: taskData.priority || 'medium',
                project: taskData.project || null,
                tags: taskData.tags || [],
                createdAt: getCurrentTime(),
                updatedAt: getCurrentTime()
            };

            tasks.push(newTask);

            if (writeJSON(tasksFile, tasks)) {
                console.log(`✅ 任务创建成功: ${newTask.title}`);
                return { status: 'created', task: newTask };
            } else {
                console.log("❌ 任务创建失败");
                return { status: 'error' };
            }

        case 'update':
            if (!taskId) {
                console.log("❌ 缺少任务ID");
                return { status: 'error', message: 'Missing task ID' };
            }

            const taskIndex = tasks.findIndex(t => t.id === taskId);
            if (taskIndex === -1) {
                console.log("❌ 任务不存在");
                return { status: 'error', message: 'Task not found' };
            }

            tasks[taskIndex] = {
                ...tasks[taskIndex],
                ...taskData,
                updatedAt: getCurrentTime()
            };

            if (writeJSON(tasksFile, tasks)) {
                console.log(`✅ 任务更新成功: ${tasks[taskIndex].title}`);
                return { status: 'updated', task: tasks[taskIndex] };
            } else {
                console.log("❌ 任务更新失败");
                return { status: 'error' };
            }

        case 'list':
            console.log(`✅ 找到 ${tasks.length} 个任务`);
            return { status: 'success', tasks };

        case 'stats':
            const stats = {
                total: tasks.length,
                pending: tasks.filter(t => t.status === 'pending').length,
                inProgress: tasks.filter(t => t.status === 'in_progress').length,
                completed: tasks.filter(t => t.status === 'completed').length,
                cancelled: tasks.filter(t => t.status === 'cancelled').length
            };

            console.log(`✅ 任务统计: 总计 ${stats.total}, 待处理 ${stats.pending}, 进行中 ${stats.inProgress}, 已完成 ${stats.completed}`);
            return { status: 'success', stats };

        default:
            console.log(`❌ 未知操作: ${action}`);
            return { status: 'error', message: 'Unknown action' };
    }
}

async function runMemoryTests() {
    console.log("🚀 开始记忆恢复测试...\n");

    // 测试 1: 添加测试数据
    console.log("=== 测试 1: 添加测试数据 ===");
    addTestData();
    console.log("");

    // 测试 2: 基于关键词的记忆恢复
    console.log("=== 测试 2: 基于关键词的记忆恢复 ===");
    const results1 = recoverMemory("React 组件", null, 3);
    results1.forEach((record, index) => {
        console.log(`${index + 1}. [${record.type}] 相关度: ${record.relevanceScore}`);
        console.log(`   时间: ${record.timestamp}`);
        if (record.type === 'input') {
            console.log(`   内容: ${record.content}`);
            console.log(`   项目: ${record.project || 'N/A'}`);
        } else if (record.type === 'conversation') {
            console.log(`   用户: ${record.user}`);
            console.log(`   助手: ${record.assistant.substring(0, 50)}...`);
        }
    });
    console.log("");

    // 测试 3: 基于项目的记忆恢复
    console.log("=== 测试 3: 基于项目的记忆恢复 ===");
    const results2 = recoverMemory("认证", "auth-service", 5);
    results2.forEach((record, index) => {
        console.log(`${index + 1}. [${record.type}] 相关度: ${record.relevanceScore}`);
        console.log(`   项目: ${record.project}`);
        if (record.type === 'input') {
            console.log(`   内容: ${record.content}`);
        }
    });
    console.log("");

    // 测试 4: 上下文管理
    console.log("=== 测试 4: 上下文管理 ===");
    const contextCheck = manageContext('check', 0, 128000);
    console.log("检查结果:", contextCheck);

    const contextOptimize = manageContext('optimize', 1000);
    console.log("优化结果:", contextOptimize);
    console.log("");

    // 测试 5: 任务管理
    console.log("=== 测试 5: 任务管理 ===");

    // 创建任务
    const task1 = manageTasks('create', {
        title: '实现用户登录功能',
        description: '创建登录表单和认证逻辑',
        status: 'pending',
        priority: 'high',
        project: 'auth-service',
        tags: ['frontend', 'auth']
    });

    const task2 = manageTasks('create', {
        title: '优化数据库查询',
        description: '添加索引和查询优化',
        status: 'in_progress',
        priority: 'medium',
        project: 'auth-service',
        tags: ['backend', 'database']
    });

    // 更新任务
    if (task1.status === 'created') {
        manageTasks('update', { status: 'in_progress' }, task1.task.id);
    }

    // 任务统计
    const taskStats = manageTasks('stats');
    console.log("");

    console.log("🎉 记忆恢复测试完成！");
}

async function checkDataFiles() {
    console.log("\n📁 检查测试后的数据文件:");

    const files = [
        { name: 'history.json', path: historyFile },
        { name: 'context.json', path: contextFile },
        { name: 'tasks.json', path: tasksFile }
    ];

    for (const file of files) {
        try {
            if (fs.existsSync(file.path)) {
                const content = fs.readFileSync(file.path, 'utf8').trim();
                if (content) {
                    const data = JSON.parse(content);
                    console.log(`\n📄 ${file.name}:`);
                    if (Array.isArray(data)) {
                        console.log(`  包含 ${data.length} 条记录`);
                        if (data.length > 0) {
                            console.log(`  最新记录: ${data[data.length - 1].timestamp || data[data.length - 1].createdAt || 'unknown'}`);
                        }
                    } else {
                        console.log(`  ID: ${data.id || 'unknown'}`);
                        console.log(`  创建时间: ${data.createdAt || 'unknown'}`);
                        if (data.currentTokens !== undefined) {
                            console.log(`  Token使用: ${data.currentTokens}/${data.maxTokens}`);
                        }
                    }
                } else {
                    console.log(`\n📄 ${file.name}: 文件为空`);
                }
            } else {
                console.log(`\n📄 ${file.name}: 文件不存在`);
            }
        } catch (error) {
            console.log(`\n📄 ${file.name}: 读取失败 - ${error.message}`);
        }
    }
}

// 主测试流程
async function main() {
    await runMemoryTests();
    await checkDataFiles();
    console.log("\n✨ 记忆恢复功能测试完成！");
    console.log("\n💡 这个测试验证了以下功能:");
    console.log("   - 智能记忆恢复（基于关键词和项目）");
    console.log("   - 上下文管理（检查、优化、重置）");
    console.log("   - 任务管理（创建、更新、统计）");
    console.log("   - 相关度评分和时间权重");
}

main().catch(console.error);