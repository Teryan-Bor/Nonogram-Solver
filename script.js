let maxscreenwidth = window.innerWidth * 0.6;
let maxscreenheight = window.innerHeight * 0.6;
console.log(maxscreenwidth);
let leftArr = []; //[],[],[] dzaxic aj mi zangvac
let aboveArr = []; // [],[],[] verevic nerqev@ mi zangavc
let totalcol;
let totalrow;
let leftCol;
let abovRow;

function genGrid() {
    let width = parseInt(document.getElementById("width").value);
    let height = parseInt(document.getElementById("height").value);
    abovRow = parseInt(document.getElementById("aboveRow").value);
    leftCol = parseInt(document.getElementById("leftCol").value);
    let grid = document.getElementsByClassName("grid-container")[0];
    let table = document.getElementById("grid");
    console.log(grid);

    table.innerHTML = "";
    totalrow = height + abovRow; //tox
    totalcol = width + leftCol; //syun

    let cellsizeW = maxscreenwidth / totalcol;
    let cellsizeH = maxscreenheight / totalrow;

    let cellsize = Math.min(cellsizeH, cellsizeW);
    grid.style.width = `${cellsize * totalcol + 2 * totalcol}px`;
    grid.style.height = `${cellsize * totalrow + 2 * totalrow}px`;

    for (let r = 0; r < totalrow; r++) {
        let row = document.createElement("tr");
        for (let c = 0; c < totalcol; c++) {
            let cell = document.createElement("td");
            cell.style.width = `${cellsize}px`;
            cell.style.height = `${cellsize}px`;

            if (r < abovRow && c < leftCol) {
                cell.classList.add("main-cell");
            } else if (r < abovRow || c < leftCol) {
                let input = document.createElement("input");
                input.style.fontSize = `${cellsize * 0.6}px`;
                cell.appendChild(input);
                cell.classList.add("clue-cell");
            }
            row.appendChild(cell);
        }
        table.appendChild(row);
    }
}
const solve = () => {
    let table = document.getElementById("grid");
    leftArr = [];
    aboveArr = [];
    let i = 0;
    //     console.log(table.rows[4].cells[0]);
    //     console.log(table.rows[4].cells[1]);
    //     console.log(table.rows[4].cells[2]);
    // // arajin
    //     console.log(table.rows[5].cells[0]);
    //     console.log(table.rows[5].cells[1]);
    //     console.log(table.rows[5].cells[2]);
    //     // erkrord
    //     console.log(table.rows[6].cells[0]);
    //     console.log(table.rows[6].cells[1]);
    //     console.log(table.rows[6].cells[2]);
    //console.log(table.rows[0].cells[1])
    // for(let x = leftCol; x < totalrow; x++){
    //    for(let y = abovRow; y < totalcol; y++){
    //     console.log(leftCol, abovRow);

    //     console.log(table[x].cell[y]);

    //    }
    // }
    for (let k = leftCol; k < totalcol; k++) {
        aboveArr.push([]);
        for (let j = 0; j < abovRow; j++) {
            let cell = table.rows[j].cells[k];
            let input = cell.querySelector("input");
            if (input.value != "") {
                let num = parseInt(input.value);
                aboveArr[i].push(num);
            }
        }
        i++;
    }
    i = 0;
    for (let k = abovRow; k < totalrow; k++) {
        leftArr.push([]);
        for (let j = 0; j < leftCol; j++) {
            let cell = table.rows[k].cells[j];
            let input = cell.querySelector("input");
            if (input.value != "") {
                let num = parseInt(input.value);
                leftArr[i].push(num);
            }
        }
        i++;
    }
    // leftArr = [[4], [1, 2], [1, 1], [2], [2]]; //tmp
    // aboveArr = [[3], [2, 2], [1], [2], [3]]; //tmp

    // console.log(aboveArr, "aboveArr");
    // console.log(leftArr, "leftArr");

    solveNonogram(leftArr, aboveArr);

    function solveNonogram(left, above) {
        let len = left.length;
        let rows = left.map((item) => {
            return generateBynaryConfig(len, item);
        });

        len = above.length;
        let cols = above.map((item) => {
            return generateBynaryConfig(len, item);
        });
        console.log(cols);

        filterConfigurations(rows, cols);
        fillTableGrid(rows, cols);

        console.log(rows, "rowww");
        // let binaryConfig = generateBynaryConfig(left[1], len) // [1,2]
        // console.log("binaryConfig", binaryConfig);
    }

};


function fillTableGrid(rows, cols){
    let table = document.getElementById("grid")
    for(let r = 0; r<rows.length; r++){
        for(let c = 0; c<cols.length; c++){
            if((rows[r][0] & (1 << c )) != 0 ){
                let cell = table.rows[r+abovRow].cells[c+leftCol];
                cell.style.backgroundColor = "black";
            }
        }
    }
}

function generateBynaryConfig(len, runs) { //
    let result = [];
    function generateConfigurations(current, startPos, remainingRuns) {
        let run = remainingRuns[0];
        if (remainingRuns.length == 0) {
            result.push(current);
            return;
        }
        for (let pos = startPos; pos <= len - run; pos++) {
            let mask = 0;
            for (let i = 0; i < run; i++) {
                mask |= 1 << (i + pos);
            }
            let newConfig = current | mask;
            generateConfigurations(
                newConfig,
                pos + 1 + run,
                remainingRuns.slice(1),
            );
        }
    }
    generateConfigurations(0, 0, runs);
    return result;
}

function filterConfigurations(rows, cols) {
    let count = 1;
    while (count > 0) {
        count = 0;
        rows.forEach((row, rowIndex) => {
            let mustFilled = row.reduce((total, item) => total & item, -1);
            let canFilled = row.reduce((total, item) => total | item, 0);
            cols.forEach((column, columnIndex) => {
                let prevLength = column.length;
                cols[columnIndex] = column.filter((c) => {
                    return !(mustFilled & (1 << columnIndex)) ||
                        (c & (1 << rowIndex));
                });
                cols[columnIndex] = cols[columnIndex].filter((c) => {
                    return canFilled & (1 << columnIndex) ||
                        !(c & (1 << rowIndex));
                });
                let removed = prevLength - column.length;
                count += removed;
            });
        });

        cols.forEach((cols, colsIndex) => {
            let mustFilled = cols.reduce((total, item) => total & item, -1);
            let canFilled = cols.reduce((total, item) => total | item, 0);
            rows.forEach((row, rowIndex) => {
                let prevLength = row.length;
                rows[rowIndex] = row.filter((r) => { //mistake
                    return !(mustFilled & (1 << rowIndex)) || (r & (1 << colsIndex));
                }).filter((r) => {
                    return (canFilled & (1 << rowIndex)) || !(r & (1 << colsIndex));
                });
            
                count += prevLength - rows[rowIndex].length
            });
        });
        console.log("Count",count)
    }

}
