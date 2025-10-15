FROM node:18-alpine

WORKDIR /app

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ .

EXPOSE 3000

# Configura Vite para escuchar en el puerto 3000 y ser accesible desde el host
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
