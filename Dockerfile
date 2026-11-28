FROM node:22-alpine
WORKDIR /app
COPY package.json server.json LICENSE README.md ./
COPY bin ./bin
COPY src ./src
EXPOSE 3098
ENTRYPOINT ["node", "bin/utilvo-mcp-server.mjs"]
