import time
import sys
import pytchat
from selenium import webdriver
from selenium.webdriver.chrome.service import Service as ChromeService
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By

# ==========================================
# 👇 [중요] 여기에 본인의 유튜브 라이브 영상 ID를 넣으세요!
# 예: 유튜브 주소가 https://www.youtube.com/watch?v=AbCdEfGh 이면 "AbCdEfGh"
VIDEO_ID = "Qzksts_JKrM" 

# 👇 게임이 실행 중인 주소 (본인이 켜둔 서버 포트에 맞게 수정)
GAME_URL = "http://localhost:8080"
# ==========================================

def run_bridge():
    print("[BRIDGE] 시스템 시작합니다...", flush=True)
    sys.stdout.flush()
    
    # 1. 크롬 브라우저 자동 실행 (게임 화면 열기)
    options = webdriver.ChromeOptions()
    # options.add_argument("--headless") # 창 없이 실행하려면 주석 해제
    options.add_experimental_option("excludeSwitches", ["enable-logging"])
    
    print("[INFO] 크롬 드라이버 설치 및 실행 중...", flush=True)
    sys.stdout.flush()
    try:
        driver = webdriver.Chrome(service=ChromeService(ChromeDriverManager().install()), options=options)
        print("[OK] 크롬 브라우저 실행 완료!", flush=True)
    except Exception as e:
        print(f"[ERROR] 크롬 드라이버 실행 실패: {e}", flush=True)
        return
    sys.stdout.flush()
    
    # 게임 페이지 접속 (재시도 로직 포함)
    print(f"[INFO] 게임 접속 중: {GAME_URL}", flush=True)
    sys.stdout.flush()
    max_retries = 5
    retry_delay = 2
    for attempt in range(max_retries):
        try:
            driver.get(GAME_URL)
            print("[OK] 게임 페이지 로드 완료!", flush=True)
            time.sleep(3) # 로딩 대기
            break
        except Exception as e:
            if attempt < max_retries - 1:
                print(f"[WARN] 접속 실패 (시도 {attempt + 1}/{max_retries}), {retry_delay}초 후 재시도...", flush=True)
                time.sleep(retry_delay)
            else:
                print(f"[ERROR] 게임 페이지 접속 실패 (최대 재시도 횟수 초과): {e}", flush=True)
                driver.quit()
                return
    sys.stdout.flush()

    # 유튜브 채팅 연결 시도
    print(f"[INFO] 유튜브 채팅 연결 시도: ID={VIDEO_ID}", flush=True)
    print(f"   URL: https://www.youtube.com/watch?v={VIDEO_ID}", flush=True)
    sys.stdout.flush()
    try:
        chat = pytchat.create(video_id=VIDEO_ID)
        print("[OK] 유튜브 채팅 연결 성공! 채팅을 기다립니다...", flush=True)
    except Exception as e:
        print(f"[ERROR] 채팅 연결 실패! VIDEO_ID를 확인하세요.", flush=True)
        print(f"   에러 상세: {e}", flush=True)
        driver.quit()
        return
    sys.stdout.flush()

    # Chat alive 확인
    if not chat.is_alive():
        print("[WARN] 채팅 세션이 즉시 종료되었습니다. 라이브가 진행 중인지, 채팅이 켜져 있는지 확인하세요.", flush=True)
        return

    print("Tip: 채팅창에 'A5', '!text 안녕', '!page 2' 등을 입력해보세요.", flush=True)
    print("=" * 60, flush=True)
    print("[INFO] 채팅 수신 대기 중... (Ctrl+C로 종료)", flush=True)
    print("=" * 60, flush=True)
    sys.stdout.flush()

    # 채팅 루프 시작
    chat_count = 0
    while chat.is_alive():
        try:
            for c in chat.get().sync_items():
                msg = c.message.strip()
                author = c.author.name
                chat_count += 1
                timestamp = time.strftime("%H:%M:%S")
                print(f"[{timestamp}] [CHAT] [{author}] {msg}", flush=True)
                sys.stdout.flush()

                # 명령어 처리 플래그
                command_handled = False

                # --- [1] 명령어 처리 (!로 시작하는 것들) ---
                # 대소문자 구분 없이 처리하기 위해 소문자로 변환
                msg_lower = msg.lower()
                if msg_lower.startswith("!"):
                    command_handled = True
                    
                    # 텍스트 전광판 (예: !text 안녕)
                    if msg_lower.startswith("!text "):
                        content = msg.replace("!text ", "").strip()
                        try:
                            driver.execute_script(f"if(window.scrollText) window.scrollText('{content}');")
                            print(f"   -> 텍스트 전광판 실행: {content}", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 텍스트 전광판 실행 실패: {e}", flush=True)
                    
                    # 페이지 변경 (예: !page 2)
                    elif msg_lower.startswith("!page "):
                        try:
                            page_num = int(msg_lower.split(" ")[1])
                            driver.execute_script(f"if(window.selectPage) window.selectPage({page_num});")
                            print(f"   -> 페이지 변경: {page_num}", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 페이지 변경 실패: {e}", flush=True)

                    # BPM 증가 (!up)
                    elif msg_lower == "!up":
                        try:
                            driver.execute_script("""
                                if(window.getBPM && window.setBPM) {
                                    var currentBPM = window.getBPM();
                                    var newBPM = Math.min(200, currentBPM + 10);
                                    window.setBPM(newBPM);
                                    console.log('BPM increased to:', newBPM);
                                }
                            """)
                            print("   -> BPM 증가 (+10)", flush=True)
                        except Exception as e:
                            print(f"   [WARN] BPM 증가 실패: {e}", flush=True)

                    # BPM 감소 (!down)
                    elif msg_lower == "!down":
                        try:
                            driver.execute_script("""
                                if(window.getBPM && window.setBPM) {
                                    var currentBPM = window.getBPM();
                                    var newBPM = Math.max(60, currentBPM - 10);
                                    window.setBPM(newBPM);
                                    console.log('BPM decreased to:', newBPM);
                                }
                            """)
                            print("   -> BPM 감소 (-10)", flush=True)
                        except Exception as e:
                            print(f"   [WARN] BPM 감소 실패: {e}", flush=True)

                    # 사운드 모드 (예: !sound 또는 !sound 1)
                    elif msg_lower.startswith("!sound"):
                        try:
                            parts = msg_lower.split()
                            if len(parts) > 1:
                                # !sound 1 형식
                                mode = int(parts[1])
                                driver.execute_script(f"""
                                    if(window.setSoundMode) {{
                                        window.setSoundMode({mode});
                                        console.log('Sound mode set to:', {mode});
                                    }}
                                """)
                                print(f"   -> 사운드 모드 변경: {mode}", flush=True)
                            else:
                                # !sound 형식 (순환)
                                driver.execute_script("""
                                    if(window.getSoundMode && window.setSoundMode) {
                                        var currentMode = window.getSoundMode();
                                        var nextMode = (currentMode + 1) % 4;
                                        window.setSoundMode(nextMode);
                                        console.log('Sound mode cycled to:', nextMode);
                                    }
                                """)
                                print("   -> 사운드 모드 순환", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 사운드 모드 변경 실패: {e}", flush=True)

                    # BPM 조절 (예: !bpm 150)
                    elif msg_lower.startswith("!bpm "):
                        try:
                            bpm = int(msg_lower.split(" ")[1])
                            driver.execute_script(f"if(window.setBPM) window.setBPM({bpm});")
                            print(f"   -> BPM 변경: {bpm}", flush=True)
                        except Exception as e:
                            print(f"   [WARN] BPM 변경 실패: {e}", flush=True)

                    # 그리드 클리어
                    elif msg_lower == "!clear":
                        try:
                            driver.execute_script("if(window.clearGrid) window.clearGrid();")
                            print("   -> 그리드 클리어 실행", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 그리드 클리어 실패: {e}", flush=True)
                    
                    # 체인 모드 토글
                    elif msg_lower == "!chain":
                        try:
                            driver.execute_script("""
                                if(window.gameScene) {
                                    var scene = window.gameScene;
                                    if(!scene) scene = window.game?.scene?.getScene('GameScene');
                                    if(scene && scene.grid) {
                                        var currentMode = scene.grid.chainMode || false;
                                        if(window.toggleChainMode) window.toggleChainMode(!currentMode);
                                    }
                                }
                            """)
                            print("   -> 체인 모드 토글 실행", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 체인 모드 토글 실패: {e}", flush=True)

                    # 구독 이벤트
                    elif msg_lower == "!subscribe" or msg_lower == "!sub":
                        try:
                            driver.execute_script("if(window.triggerSubscriptionEffect) window.triggerSubscriptionEffect();")
                            print("   -> 구독 이벤트 트리거", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 구독 이벤트 실패: {e}", flush=True)

                    # 좋아요 이벤트
                    elif msg_lower == "!like":
                        try:
                            driver.execute_script("if(window.triggerLike) window.triggerLike();")
                            print("   -> 좋아요 이벤트 트리거", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 좋아요 이벤트 실패: {e}", flush=True)

                # --- [2] 좌표 입력 (명령어가 아닐 때만, 예: A5, P12) ---
                elif not command_handled:
                    # 좌표 형식 확인 (A-P, 1-16)
                    import re
                    if re.match(r'^[A-Pa-p](1[0-6]|[1-9])$', msg):
                        try:
                            driver.execute_script(f"if(window.triggerCell) window.triggerCell('{msg}');")
                            print(f"   -> 좌표 명령 실행: {msg}", flush=True)
                        except Exception as e:
                            print(f"   [WARN] 좌표 명령 실행 실패: {e}", flush=True)

                # --- [3] 이벤트 트리거 (구독/좋아요 키워드 감지) ---
                if "구독" in msg:
                    try:
                        driver.execute_script("if(window.triggerSubscriptionEffect) window.triggerSubscriptionEffect();")
                        print("   -> 구독 이벤트 트리거 (키워드)", flush=True)
                    except Exception as e:
                        print(f"   [WARN] 구독 이벤트 실패: {e}", flush=True)
                
                if "좋아요" in msg:
                    try:
                        driver.execute_script("if(window.triggerLike) window.triggerLike();")
                        print("   -> 좋아요 이벤트 트리거 (키워드)", flush=True)
                    except Exception as e:
                        print(f"   [WARN] 좋아요 이벤트 실패: {e}", flush=True)
                
                sys.stdout.flush()
        except Exception as e:
            print(f"[WARN] 채팅 처리 중 오류 발생: {e}", flush=True)
            sys.stdout.flush()

        time.sleep(0.1) # CPU 과부하 방지

    print("[INFO] 채팅 세션이 종료되었습니다. 라이브가 꺼졌거나 채팅이 비활성화되었을 수 있습니다.", flush=True)

if __name__ == "__main__":
    try:
        run_bridge()
    except KeyboardInterrupt:
        print("\n[STOP] 프로그램 종료 (Ctrl+C)", flush=True)
        sys.stdout.flush()
    except Exception as e:
        print(f"\n[ERROR] 예상치 못한 오류 발생: {e}", flush=True)
        import traceback
        traceback.print_exc()
        sys.stdout.flush()