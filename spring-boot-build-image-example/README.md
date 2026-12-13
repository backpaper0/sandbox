# spring-boot-build-image-example

## キャッシュ

イメージ構築とイメージ起動それぞれにレイヤーキャッシュがある。

```shell
❯ docker volume ls | grep pack-cache-
local     pack-cache-5cbe5692dbc4.build
local     pack-cache-5cbe5692dbc4.launch
```

ハッシュ値はイメージ名を SHA-256 ハッシュした値の先頭12文字を使用しているみたい。

```shell
❯ printf 'index.docker.io/library/demo:0.0.1-SNAPSHOT' | sha256sum | cut -c1-12
5cbe5692dbc4
```

