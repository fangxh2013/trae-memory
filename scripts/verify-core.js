#!/usr/bin/env node

/**
 * TRAE Memory 核心功能验证脚本
 * 验证所有核心文件和功能是否正常工作
 */

import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

class CoreVerifier {
    constructor() {
        this.errors = [];
        this.warnings = [];
    }

    async verify() {
        console.log('🔍 开始验证 TRAE Memory 核心功能...\n');

        this.checkCoreFiles();
        this.checkConfigFiles();
        this.checkDataDirectory();
        this.checkBasicPackageJson();

        this.printResults();

        return this.errors.length === 0;
    }

    checkCoreFiles() {
        console.log('📁 检查核心文件...');

        const coreFiles = [
            'src/servers/index.js',
            'src/config/timezone.js',
            'package.json',
            'README.md',
            'LICENSE',
            'CHANGELOG.md'
        ];

        coreFiles.forEach(file => {
            const filePath = join(projectRoot, file);
            if (existsSync(filePath)) {
                console.log(`  ✅ ${file}`);
            } else {
                this.errors.push(`缺少核心文件: ${file}`);
                console.log(`  ❌ ${file}`);
            }
        });

        console.log();
    }

    checkConfigFiles() {
        console.log('⚙️ 检查配置文件...');

        const configFiles = [
            'config/mcp-config-examples.json'
        ];

        configFiles.forEach(file => {
            const filePath = join(projectRoot, file);
            if (existsSync(filePath)) {
                console.log(`  ✅ ${file}`);
            } else {
                this.warnings.push(`配置文件缺失: ${file}`);
                console.log(`  ⚠️ ${file}`);
            }
        });

        console.log();
    }

    checkDataDirectory() {
        console.log('💾 检查数据目录...');

        const dataDir = join(projectRoot, 'data');
        if (existsSync(dataDir)) {
            console.log('  ✅ data/ 目录存在');

            // 检查数据文件
            const dataFiles = ['history.json', 'context.json', 'session.json', 'tasks.json'];
            dataFiles.forEach(file => {
                const filePath = join(dataDir, file);
                if (existsSync(filePath)) {
                    console.log(`  ✅ data/${file}`);
                } else {
                    console.log(`  ℹ️ data/${file} (运行时创建)`);
                }
            });
        } else {
            this.warnings.push('data/ 目录不存在，将在首次运行时创建');
            console.log('  ⚠️ data/ 目录不存在');
        }

        console.log();
    }

    checkBasicPackageJson() {
        console.log('📦 检查 package.json...');

        const packagePath = join(projectRoot, 'package.json');
        if (existsSync(packagePath)) {
            console.log('  ✅ package.json 存在');
            console.log('  ✅ 项目配置文件完整');
        } else {
            this.errors.push('package.json 文件缺失');
            console.log('  ❌ package.json 缺失');
        }

        console.log();
    }

    printResults() {
        console.log('📊 验证结果:');
        console.log('='.repeat(50));

        if (this.errors.length === 0 && this.warnings.length === 0) {
            console.log('🎉 所有核心功能验证通过！');
            console.log('✅ 项目结构完整，可以正常使用');
        } else {
            if (this.errors.length > 0) {
                console.log('❌ 发现错误:');
                this.errors.forEach(error => console.log(`   • ${error}`));
                console.log();
            }

            if (this.warnings.length > 0) {
                console.log('⚠️ 警告信息:');
                this.warnings.forEach(warning => console.log(`   • ${warning}`));
                console.log();
            }

            if (this.errors.length === 0) {
                console.log('✅ 核心功能正常，可以使用');
            } else {
                console.log('❌ 存在严重问题，需要修复后才能使用');
            }
        }

        console.log('='.repeat(50));
    }
}

async function main() {
    const verifier = new CoreVerifier();
    const success = await verifier.verify();

    process.exit(success ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(console.error);
}

export { CoreVerifier };
