# Build the site
FROM node:24-alpine AS build
WORKDIR /app
# Copied first so packages are only reinstalled when they change
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Serve it. Only the built files end up in the final image.
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
