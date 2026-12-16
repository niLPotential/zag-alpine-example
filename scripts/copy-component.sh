#!/bin/bash

zagdir="../zag"

cp -r $zagdir/e2e/src/$1* ./e2e/src/
cp $zagdir/examples/styles/$1*.css ./src/styles/
touch ./src/scripts/$1.ts
mkdir ./src/pages/$1
for example in $( ls $zagdir/examples/next-ts/app/$1 ) ; do
	cp $zagdir/examples/next-ts/app/$1/$example/page.tsx ./src/pages/$1/$example.astro;
done
pnpm add "@zag-js/$1@next"
