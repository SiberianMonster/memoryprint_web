/* eslint-disable max-len */
import { fabric } from 'fabric'
import { ImageFormType } from "~/static/enums/editor"

type PathGenerator = (width: number, height: number) => fabric.Object

export const generators: { [pathType: string]: PathGenerator } = {
  [ImageFormType.Rect]: (width: number, height: number) => {
    return new fabric.Rect({
      width: width,
      height: height,
      fill: undefined,
    })
  },
  [ImageFormType.Circle]: (width: number, height: number) => {
    return new fabric.Rect({
      width: width,
      height: height,
      rx: width / 2,
      ry: height / 2,
      fill: undefined,
    })
  },
  [ImageFormType.Ellipse]: (width: number, height: number) => {
    return new fabric.Rect({
      width: width,
      height: height,
      rx: width / 2,
      ry: height / 2,
      fill: undefined,
    })
  },
  [ImageFormType.Heart]: (width: number, height: number) => {
    // All scalefactors calculated by formula:
    // for x points: (point / (originalSvgRightestPoint - originalSvgLeftestPoint)).toFixed(4)
    // for y points: (point / (originalSvgLowestPoint - originalSvgHighestPoint)).toFixed(4)
    return new fabric.Path(`
      M ${width * 0.5439} ${height * 1.1298}
      L ${width * 0.1360} ${height * 0.7263}
      C ${width * 0.1008} ${height * 0.6920} ${width * 0.0735} ${height * 0.6376} ${width * 0.0592} ${height * 0.5778}
      C ${width * 0.0449} ${height * 0.5179} ${width * 0.0440} ${height * 0.4547} ${width * 0.0567} ${height * 0.3943}
      C ${width * 0.0701} ${height * 0.3360} ${width * 0.0959} ${height * 0.2828} ${width * 0.1316} ${height * 0.2397}
      C ${width * 0.1673} ${height * 0.1966} ${width * 0.2117} ${height * 0.1651} ${width * 0.2606} ${height * 0.1483}
      C ${width * 0.3096} ${height * 0.1314} ${width * 0.3613} ${height * 0.1298} ${width * 0.4109} ${height * 0.1435}
      C ${width * 0.4605} ${height * 0.1572} ${width * 0.5063} ${height * 0.1858} ${width * 0.5439} ${height * 0.2421}
      C ${width * 0.5815} ${height * 0.1858} ${width * 0.6273} ${height * 0.1572} ${width * 0.6769} ${height * 0.1435}
      C ${width * 0.7265} ${height * 0.1298} ${width * 0.7783} ${height * 0.1314} ${width * 0.8272} ${height * 0.1483}
      C ${width * 0.8761} ${height * 0.1651} ${width * 0.9205} ${height * 0.1966} ${width * 0.9562} ${height * 0.2397}
      C ${width * 0.9920} ${height * 0.2828} ${width * 1.0177} ${height * 0.3360} ${width * 1.0311} ${height * 0.3943}
      C ${width * 1.0440} ${height * 0.4552} ${width * 1.0432} ${height * 0.5191} ${width * 1.0286} ${height * 0.5795}
      C ${width * 1.0140} ${height * 0.6398} ${width * 0.9863} ${height * 0.6946} ${width * 0.9518} ${height * 0.7263}
      L ${width * 0.5439} ${height * 1.1298}
      Z
    `, {
      fill: undefined,
    })
  },
  [ImageFormType.Star]: (width: number, height: number) => {
    // All scalefactors calculated by formula:
    // for x points: (point / (originalSvgRightestPoint - originalSvgLeftestPoint)).toFixed(4)
    // for y points: (point / (originalSvgLowestPoint - originalSvgHighestPoint)).toFixed(4)
    return new fabric.Path(`
      M ${width * 0.2337} ${height * 0.9992}
      C ${width * 0.2183} ${height * 0.9994} ${width * 0.2033} ${height * 0.9943} ${width * 0.1909} ${height * 0.9848}
      C ${width * 0.1798} ${height * 0.9766} ${width * 0.1712} ${height * 0.9652} ${width * 0.1660} ${height * 0.9521}
      C ${width * 0.1608} ${height * 0.9390} ${width * 0.1593} ${height * 0.9247} ${width * 0.1616} ${height * 0.9108}
      L ${width * 0.2081} ${height * 0.6448}
      L ${width * 0.0220} ${height * 0.4525}
      C ${width * 0.0125} ${height * 0.4429} ${width * 0.0057} ${height * 0.4308} ${width * 0.0024} ${height * 0.4176}
      C ${width * -0.0010} ${height * 0.4043} ${width * -0.0008} ${height * 0.3904} ${width * 0.0030} ${height * 0.3773}
      C ${width * 0.0067} ${height * 0.3641} ${width * 0.0138} ${height * 0.3523} ${width * 0.0235} ${height * 0.3430}
      C ${width * 0.0333} ${height * 0.3337} ${width * 0.0453} ${height * 0.3273} ${width * 0.0583} ${height * 0.3246}
      L ${width * 0.3166} ${height * 0.2856}
      L ${width * 0.4348} ${height * 0.0423}
      C ${width * 0.4408} ${height * 0.0296} ${width * 0.4501} ${height * 0.0189} ${width * 0.4617} ${height * 0.0114}
      C ${width * 0.4733} ${height * 0.0040} ${width * 0.4867} ${height * 0.0000} ${width * 0.5004} ${height * 0.0000}
      C ${width * 0.5141} ${height * 0.0000} ${width * 0.5275} ${height * 0.0040} ${width * 0.5391} ${height * 0.0114}
      C ${width * 0.5507} ${height * 0.0189} ${width * 0.5600} ${height * 0.0296} ${width * 0.5660} ${height * 0.0423}
      L ${width * 0.6815} ${height * 0.2827}
      L ${width * 0.9425} ${height * 0.3236}
      C ${width * 0.9559} ${height * 0.3258} ${width * 0.9684} ${height * 0.3317} ${width * 0.9786} ${height * 0.3407}
      C ${width * 0.9889} ${height * 0.3497} ${width * 0.9966} ${height * 0.3615} ${width * 1.0007} ${height * 0.3747}
      C ${width * 1.0049} ${height * 0.3880} ${width * 1.0055} ${height * 0.4022} ${width * 1.0024} ${height * 0.4157}
      C ${width * 0.9992} ${height * 0.4293} ${width * 0.9926} ${height * 0.4417} ${width * 0.9830} ${height * 0.4515}
      L ${width * 0.7969} ${height * 0.6400}
      L ${width * 0.8402} ${height * 0.9088}
      C ${width * 0.8431} ${height * 0.9230} ${width * 0.8420} ${height * 0.9378} ${width * 0.8371} ${height * 0.9514}
      C ${width * 0.8321} ${height * 0.9649} ${width * 0.8234} ${height * 0.9767} ${width * 0.8121} ${height * 0.9854}
      C ${width * 0.8008} ${height * 0.9940} ${width * 0.7874} ${height * 0.9991} ${width * 0.7734} ${height * 1.0000}
      C ${width * 0.7594} ${height * 1.0009} ${width * 0.7454} ${height * 0.9977} ${width * 0.7331} ${height * 0.9906}
      L ${width * 0.5004} ${height * 0.8651}
      L ${width * 0.2677} ${height * 0.9906}
      C ${width * 0.2572} ${height * 0.9963} ${width * 0.2456} ${height * 0.9992} ${width * 0.2337} ${height * 0.9992}
      Z
    `, {
      fill: undefined,
    })
  },
}
