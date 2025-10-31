#!/usr/bin/env node

/**
 * 时区配置测试脚本
 * 用于验证时区设置是否正确
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 导入时区配置
import { formatTime, getBeijingTime, getCurrentTime, getRelativeTime, TIMEZONE } from '../src/config/timezone.js';

console.log('🕐 TRAE Memory 时区配置测试\n');

// 1. 显示当前配置
console.log('📋 当前配置:');
console.log(`   配置时区: ${TIMEZONE}`);
console.log(`   系统时区: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
console.log(`   Node.js 版本: ${process.version}`);
console.log();

// 2. 时间格式测试
console.log('🕐 时间格式测试:');
const now = new Date();
console.log(`   系统时间 (UTC): ${now.toISOString()}`);
console.log(`   配置时区时间: ${getCurrentTime()}`);
console.log(`   北京时间: ${getBeijingTime()}`);
console.log(`   可读格式: ${formatTime(now)}`);
console.log(`   相对时间: ${getRelativeTime(now)}`);
console.log();

// 3. 测试不同时间点
console.log('📅 时间点测试:');
const testTimes = [
    new Date(Date.now() - 5 * 60 * 1000),      // 5分钟前
    new Date(Date.now() - 2 * 60 * 60 * 1000), // 2小时前
    new Date(Date.now() - 24 * 60 * 60 * 1000), // 1天前
];

testTimes.forEach((time, index) => {
    console.log(`   测试时间 ${index + 1}:`);
    console.log(`     UTC: ${time.toISOString()}`);
    console.log(`     北京时间: ${getBeijingTime(time)}`);
    console.log(`     相对时间: ${getRelativeTime(time)}`);
    console.log();
});

// 4. 检查数据文件中的时间格式
console.log('📁 数据文件时间格式检查:');
const dataDir = path.resolve('./data');
const dataFiles = ['history.json', 'session.json', 'context.json', 'tasks.json'];

dataFiles.forEach(filename => {
    const filepath = path.join(dataDir, filename);
    if (fs.existsSync(filepath)) {
        try {
            const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
            console.log(`   ${filename}:`);

            // 检查不同类型的时间字段
            const timeFields = ['timestamp', 'createdAt', 'updatedAt', 'startTime', 'endTime', 'lastActivity'];
            let foundTimes = [];

            function findTimeFields(obj, prefix = '') {
                if (Array.isArray(obj)) {
                    obj.forEach((item, index) => findTimeFields(item, `${prefix}[${index}]`));
                } else if (obj && typeof obj === 'object') {
                    Object.keys(obj).forEach(key => {
                        if (timeFields.includes(key) && typeof obj[key] === 'string') {
                            foundTimes.push({
                                field: `${prefix}${key}`,
                                value: obj[key],
                                isUTC: obj[key].endsWith('Z'),
                                hasTimezone: /[+-]\d{2}:\d{2}$/.test(obj[key])
                            });
                        } else if (typeof obj[key] === 'object') {
                            findTimeFields(obj[key], `${prefix}${key}.`);
                        }
                    });
                }
            }

            findTimeFields(data);

            if (foundTimes.length > 0) {
                foundTimes.slice(0, 3).forEach(time => {
                    const status = time.isUTC ? '(UTC)' : time.hasTimezone ? '(有时区)' : '(本地)';
                    console.log(`     ${time.field}: ${time.value} ${status}`);
                });
                if (foundTimes.length > 3) {
                    console.log(`     ... 还有 ${foundTimes.length - 3} 个时间字段`);
                }
            } else {
                console.log(`     未找到时间字段`);
            }
        } catch (error) {
            console.log(`     读取失败: ${error.message}`);
        }
    } else {
        console.log(`   ${filename}: 文件不存在`);
    }
    console.log();
});

// 5. 环境变量检查
console.log('🔧 环境变量检查:');
const envVars = ['TIMEZONE', 'TZ', 'NODE_ENV'];
envVars.forEach(varName => {
    const value = process.env[varName];
    console.log(`   ${varName}: ${value || '未设置'}`);
});
console.log();

// 6. 建议
console.log('💡 建议:');
if (TIMEZONE === 'Asia/Shanghai') {
    console.log('   ✅ 已正确配置为北京时间');
} else {
    console.log(`   ⚠️  当前时区为 ${TIMEZONE}，如需北京时间请设置 TIMEZONE=Asia/Shanghai`);
}

const hasUTCTimes = dataFiles.some(filename => {
    const filepath = path.join(dataDir, filename);
    if (fs.existsSync(filepath)) {
        try {
            const content = fs.readFileSync(filepath, 'utf8');
            return content.includes('"timestamp":"') && content.includes('Z"');
        } catch {
            return false;
        }
    }
    return false;
});

if (hasUTCTimes) {
    console.log('   ⚠️  检测到数据文件中有 UTC 时间格式，建议运行时区迁移脚本');
    console.log('   💡 运行: npm run migrate-timezone');
}

console.log('   📖 详细配置说明请参考: docs/timezone-config.md');
console.log('\n✅ 时区配置测试完成');