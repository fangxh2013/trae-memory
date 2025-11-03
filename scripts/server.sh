#!/bin/bash

# TRAE Memory 服务管理脚本
# 用法: ./scripts/server.sh [start|stop|restart|status|logs]

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERVER_FILE="$PROJECT_DIR/src/servers/index.js"
PID_FILE="$PROJECT_DIR/.server.pid"
LOG_FILE="$PROJECT_DIR/logs/server.log"

# 创建日志目录
mkdir -p "$PROJECT_DIR/logs"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}[$(date '+%Y-%m-%d %H:%M:%S')] ${message}${NC}"
}

# 检查服务状态
check_status() {
    if [ -f "$PID_FILE" ]; then
        local pid=$(cat "$PID_FILE")
        if ps -p "$pid" > /dev/null 2>&1; then
            return 0  # 运行中
        else
            rm -f "$PID_FILE"
            return 1  # 未运行
        fi
    else
        return 1  # 未运行
    fi
}

# 启动服务
start_server() {
    if check_status; then
        print_message $YELLOW "服务已在运行中 (PID: $(cat $PID_FILE))"
        return 0
    fi

    print_message $BLUE "正在启动 TRAE Memory 服务..."
    
    # 检查Node.js是否可用
    if ! command -v node &> /dev/null; then
        print_message $RED "错误: 未找到 Node.js，请先安装 Node.js"
        return 1
    fi

    # 检查服务文件是否存在
    if [ ! -f "$SERVER_FILE" ]; then
        print_message $RED "错误: 服务文件不存在: $SERVER_FILE"
        return 1
    fi

    # 启动服务并记录PID
    cd "$PROJECT_DIR"
    nohup node "$SERVER_FILE" > "$LOG_FILE" 2>&1 &
    local pid=$!
    echo $pid > "$PID_FILE"
    
    # 等待一秒检查是否启动成功
    sleep 1
    if check_status; then
        print_message $GREEN "✅ 服务启动成功 (PID: $pid)"
        print_message $BLUE "📝 日志文件: $LOG_FILE"
        return 0
    else
        print_message $RED "❌ 服务启动失败，请检查日志: $LOG_FILE"
        return 1
    fi
}

# 停止服务
stop_server() {
    if ! check_status; then
        print_message $YELLOW "服务未在运行"
        return 0
    fi

    local pid=$(cat "$PID_FILE")
    print_message $BLUE "正在停止服务 (PID: $pid)..."
    
    # 尝试优雅停止
    kill "$pid" 2>/dev/null
    
    # 等待最多10秒
    local count=0
    while [ $count -lt 10 ] && ps -p "$pid" > /dev/null 2>&1; do
        sleep 1
        count=$((count + 1))
    done
    
    # 如果还在运行，强制停止
    if ps -p "$pid" > /dev/null 2>&1; then
        print_message $YELLOW "强制停止服务..."
        kill -9 "$pid" 2>/dev/null
    fi
    
    rm -f "$PID_FILE"
    print_message $GREEN "✅ 服务已停止"
}

# 重启服务
restart_server() {
    print_message $BLUE "正在重启服务..."
    stop_server
    sleep 2
    start_server
}

# 显示服务状态
show_status() {
    if check_status; then
        local pid=$(cat "$PID_FILE")
        print_message $GREEN "✅ 服务正在运行 (PID: $pid)"
        
        # 显示进程信息
        echo ""
        echo "进程信息:"
        ps -p "$pid" -o pid,ppid,cmd,etime,pcpu,pmem
        
        # 显示端口信息（如果有）
        echo ""
        echo "网络连接:"
        lsof -p "$pid" -i 2>/dev/null || echo "无网络连接"
        
    else
        print_message $RED "❌ 服务未运行"
    fi
}

# 显示日志
show_logs() {
    if [ -f "$LOG_FILE" ]; then
        print_message $BLUE "📝 最近的日志 (最后50行):"
        echo ""
        tail -n 50 "$LOG_FILE"
    else
        print_message $YELLOW "日志文件不存在: $LOG_FILE"
    fi
}

# 实时监控日志
monitor_logs() {
    if [ -f "$LOG_FILE" ]; then
        print_message $BLUE "📝 实时监控日志 (按 Ctrl+C 退出):"
        echo ""
        tail -f "$LOG_FILE"
    else
        print_message $YELLOW "日志文件不存在: $LOG_FILE"
    fi
}

# 主函数
main() {
    case "${1:-}" in
        start)
            start_server
            ;;
        stop)
            stop_server
            ;;
        restart)
            restart_server
            ;;
        status)
            show_status
            ;;
        logs)
            show_logs
            ;;
        monitor)
            monitor_logs
            ;;
        *)
            echo "TRAE Memory 服务管理脚本"
            echo ""
            echo "用法: $0 {start|stop|restart|status|logs|monitor}"
            echo ""
            echo "命令说明:"
            echo "  start   - 启动服务"
            echo "  stop    - 停止服务"
            echo "  restart - 重启服务"
            echo "  status  - 查看服务状态"
            echo "  logs    - 查看最近日志"
            echo "  monitor - 实时监控日志"
            echo ""
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"