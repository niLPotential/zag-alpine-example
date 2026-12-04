#!/bin/bash

zagdir="../zag"

for test in $( ls $zagdir/e2e/$1*.e2e.ts ); do
	cp $test ./e2e/
done
cp $zagdir/e2e/models/$1.model.ts ./e2e/models/
cp $zagdir/examples/styles/$1.css ./src/styles/
touch ./src/scripts/$1.ts
mkdir ./src/pages/$1
for example in $( ls $zagdir/examples/next-ts/app/$1 ) ; do
	cp $zagdir/examples/next-ts/app/$1/$example/page.tsx ./src/pages/$1/$example.astro;
done
pnpm add "@zag-js/$1@next"
