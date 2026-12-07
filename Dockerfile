FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json server.js test.mjs ./
RUN npm ci --omit=dev
COPY public ./public
RUN node test.mjs
ENV PORT=3000 DB_PATH=/data/cashflow.db
VOLUME /data
EXPOSE 3000
CMD ["node", "--disable-warning=ExperimentalWarning", "server.js"]
