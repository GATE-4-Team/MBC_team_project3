# 배포용 (Render, Railway 처럼 서버를 계속 켜 두는 서비스). 설정값은 README 의 "배포" 참고
FROM node:24-slim AS web
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json frontend/
RUN npm --prefix frontend ci
COPY frontend frontend
RUN npm --prefix frontend run build

FROM python:3.12-slim
# 안내 AI 가 말하는 날짜와 하루 사용 횟수를 한국 시간으로
ENV TZ=Asia/Seoul PYTHONUNBUFFERED=1
WORKDIR /app
COPY backend/requirements.txt backend/
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend backend
COPY lobby lobby
COPY --from=web /app/frontend/dist frontend/dist
USER nobody
CMD ["python", "-m", "backend.main"]
