#!/usr/bin/env node

/**
 * 时区迁移脚本
 * 将现有数据文件中的 UTC 时间转换为指定时区时间
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TIMEZONE } from '../src/config/timezone.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve('./data');
const backupDir = path.resolve('./data/backup');

// 确保备份目录存在
if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
}

console.log('🔄 TRAE Memory 时区迁移工具\n');
console.log(`📍 目标时区: ${TIMEZONE}`);
console.log(`📁 数据目录: ${dataDir}`);
console.log(`💾 备份目录: ${backupDir}\n`);

// 需要处理的数据文件
const dataFiles = [
    'history.json',
    'session.json',
    'context.json',
    'tasks.json'
];

// 时间字段映射
const timeFields = {
    'history.json': ['timestamp', 'startTime', 'endTime', 'lastActivity'],
    'session.json': ['startTime', 'lastActivity'],
    'context.json': ['createdAt', 'timestamp'],
    'tasks.json': ['createdAt', 'updatedAt']
};

/**
 * 转换 UTC 时间到目标时区
 */
function convertUTCToTimezone(utcTimeString) {
    try {
        const date = new Date(utcTimeString);
        if (isNaN(date.getTime())) {
            return utcTimeString; // 无效日期，保持原样
        }

        // 使用时区配置转换
        return date.toLocaleString('sv-SE', {
            timeZone: TIMEZONE,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).replace(' ', 'T') + '+08:00'; // 假设是北京时间

    } catch (error) {
        console.warn(`⚠️  时间转换失败: ${utcTimeString} - ${error.message}`);
        return utcTimeString;
    }
}

/**
 * 递归处理对象中的时间字段
 */
function processTimeFields(obj, fieldsToProcess, stats) {
    if (Array.isArray(obj)) {
        return obj.map(item => processTimeFields(item, fieldsToProcess, stats));
    } else if (obj && typeof obj === 'object') {
        const result = {};
        for (const [key, value] of Object.entries(obj)) {
            if (fieldsToProcess.includes(key) && typeof value === 'string') {
                // 检查是否是 UTC 时间格式
                if (value.endsWith('Z') || /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
                    const converted = convertUTCToTimezone(value);
                    result[key] = converted;
                    stats.converted++;
                    console.log(`   ✅ ${key}: ${value} → ${converted}`);
                } else {
                    result[key] = value;
                    stats.skipped++;
                }
            } else if (typeof value === 'object') {
                result[key] = processTimeFields(value, fieldsToProcess, stats);
            } else {
                result[key] = value;
            }
        }
        return result;
    }
    return obj;
}

/**
 * 备份文件
 */
function backupFile(filename) {
    const sourcePath = path.join(dataDir, filename);
    const backupPath = path.join(backupDir, `${filename}.backup.${Date.now()}`);

    if (fs.existsSync(sourcePath)) {
        fs.copyFileSync(sourcePath, backupPath);
        console.log(`💾 已备份: ${filename} → ${path.basename(backupPath)}`);
        return true;
    }
    return false;
}

/**
 * 处理单个数据文件
 */
function processDataFile(filename) {
    const filepath = path.join(dataDir, filename);

    if (!fs.existsSync(filepath)) {
        console.log(`⏭️  跳过不存在的文件: ${filename}`);
        return { converted: 0, skipped: 0, error: null };
    }

    console.log(`\n📄 处理文件: ${filename}`);

    try {
        // 备份原文件
        backupFile(filename);

        // 读取数据
        const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
        const fieldsToProcess = timeFields[filename] || [];

        console.log(`   🔍 检查字段: ${fieldsToProcess.join(', ')}`);

        // 处理时间字段
        const stats = { converted: 0, skipped: 0 };
        const processedData = processTimeFields(data, fieldsToProcess, stats);

        // 写回文件
        if (stats.converted > 0) {
            fs.writeFileSync(filepath, JSON.stringify(processedData, null, 2), 'utf8');
            console.log(`   ✅ 已更新文件，转换了 ${stats.converted} 个时间字段`);
        } else {
            console.log(`   ℹ️  无需更新，所有时间字段已是正确格式`);
        }

        return { ...stats, error: null };

    } catch (error) {
        console.error(`   ❌ 处理失败: ${error.message}`);
        return { converted: 0, skipped: 0, error: error.message };
    }
}

/**
 * 主函数
 */
async function main() {
    const totalStats = { converted: 0, skipped: 0, errors: [] };

    console.log('🚀 开始迁移...\n');

    for (const filename of dataFiles) {
        const result = processDataFile(filename);
        totalStats.converted += result.converted;
        totalStats.skipped += result.skipped;
        if (result.error) {
            totalStats.errors.push(`${filename}: ${result.error}`);
        }
    }

    // 输出总结
    console.log('\n📊 迁移总结:');
    console.log(`   ✅ 成功转换: ${totalStats.converted} 个时间字段`);
    console.log(`   ⏭️  跳过字段: ${totalStats.skipped} 个`);
    console.log(`   ❌ 错误数量: ${totalStats.errors.length} 个`);

    if (totalStats.errors.length > 0) {
        console.log('\n❌ 错误详情:');
        totalStats.errors.forEach(error => console.log(`   - ${error}`));
    }

    if (totalStats.converted > 0) {
        console.log('\n🎉 迁移完成！');
        console.log('💡 提示:');
        console.log('   - 原文件已备份到 data/backup/ 目录');
        console.log('   - 如有问题可以从备份恢复');
        console.log('   - 建议运行 npm run check:time 验证结果');
    } else {
        console.log('\n✅ 所有数据已是正确的时区格式，无需迁移');
    }

    // 验证迁移结果
    console.log('\n🔍 验证迁移结果...');
    const { spawn } = await import('child_process');
    const child = spawn('npm', ['run', 'check:time'], {
        stdio: 'inherit',
        cwd: process.cwd()
    });

    child.on('close', (code) => {
        if (code === 0) {
            console.log('\n✅ 验证完成');
        } else {
            console.log('\n⚠️  验证过程中出现问题，请手动检查');
        }
    });
}

// 运行迁移
main().catch(error => {
    console.error('💥 迁移过程中发生错误:', error);
    process.exit(1);
});