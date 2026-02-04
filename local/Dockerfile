FROM node:18-alpine

EXPOSE 3000

ENV NUXT_HOST=0.0.0.0
ENV NUXT_PORT=3000

WORKDIR /var/www/html

RUN apk add --no-cache build-base make gcc g++ pkgconfig pixman-dev cairo-dev jpeg-dev libjpeg-turbo-dev pango-dev giflib-dev

ENTRYPOINT yarn install && yarn dev
