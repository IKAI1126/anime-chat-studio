// Hand art is split at the phone plane. The fingers stay behind the phone.
// The only exposed back contour runs from the index knuckle to the palm.
const ink = '#281f28';
const colors = (hand: string) =>
  hand === 'male'
    ? { light: '#b39882', shadow: '#70554f' }
    : hand === 'female'
      ? { light: '#d5b39e', shadow: '#8c6664' }
      : { light: '#bda792', shadow: '#78605c' };

export function Grip({ hand = 'neutral' }: { hand?: string }) {
  const { light, shadow } = colors(hand);
  return (
    <svg width={1000} height={2100} style={{ position: 'absolute', overflow: 'visible' }}>
      <g
        transform={
          hand === 'male'
            ? 'translate(-60 -120) scale(1.06 1.07)'
            : hand === 'female'
              ? 'translate(108 96) scale(.89 .94)'
              : undefined
        }
      >
        <path
          fill={light}
          stroke={ink}
          strokeWidth={2.6}
          strokeLinejoin="round"
          d="M907 1101 C1003 1105 1022 1114 1051 1124 Q1110 1156 1160 1163
         Q1172 1165 1179 1177 L1203 1248 Q1208 1260 1226 1295
         C1262 1375 1310 1496 1350 1577 Q1362 1601 1413 1649
         L2400 2478 2400 3400 933 3400Z"
        />
        <path
          fill={shadow}
          d="M973 1240 Q1019 1289 1054 1283 L1121 1228
         C1103 1260 1087 1309 1091 1339 Q1118 1495 1140 1546
         C1156 1580 1225 1597 1253 1577 L1197 1640 Q1186 1653 1204 1773
         L955 1807Z"
        />
        <path
          fill={ink}
          opacity=".88"
          d="M1021 1350 Q1049 1345 1069 1310
         Q1099 1255 1121 1228 C1104 1257 1089 1302 1057 1332 Q1044 1347 1021 1355Z
         M1136 1624 Q1157 1607 1200 1603 Q1232 1601 1253 1577
         Q1237 1602 1201 1606 Q1163 1609 1140 1629Z"
        />
        <path
          fill="#745b55"
          d="M1141 1189 Q1162 1187 1171 1206 Q1184 1230 1174 1224
         Q1152 1204 1141 1189Z"
        />
        <path fill={ink} d="M1141 1189 Q1164 1188 1174 1212 L1163 1200Z" />
      </g>
    </svg>
  );
}

export function Case() {
  return (
    <svg width={1000} height={2100} style={{ position: 'absolute', overflow: 'visible' }}>
      <rect
        x={-60}
        y={-6}
        width={1085}
        height={2140}
        rx={91}
        fill="#222331"
        stroke="#14101b"
        strokeWidth={6}
      />
      <path fill="#484755" d="M-56 121 L-26 80 -26 2041 -56 1977Z" />
      <path fill="#777282" d="M-56 215 L-26 206 -26 687 -56 739Z" />
      <path fill="#f3bf8a" d="M-55 93 L-49 99 -51 788 -54 933Z" />
      <path fill="#302e3b" d="M-55 1250 L-26 1217 -26 1758 -55 1800Z" />
      {[538, 731].map((y) => (
        <g key={y} transform={'translate(-63 ' + y + ')'}>
          <rect width="18" height="155" rx="9" fill="#23232e" stroke="#100e1a" strokeWidth="3" />
          <rect width="9" height="141" x="2" y="5" rx="4" fill="#686473" />
          <path fill="#ecc6a0" d="M2 36V9L5 5H9L5 16Z" />
        </g>
      ))}
      <path stroke="#171622" strokeWidth={8} d="M-58 417 L-23 395 M-58 1550 L-23 1529" />
      <rect
        x={-31}
        y={-28}
        width={1060}
        height={2156}
        rx={92}
        fill="#141320"
        stroke="#39323d"
        strokeWidth={4}
      />
      <rect
        x={-23}
        y={-22}
        width={1046}
        height={2144}
        rx={86}
        fill="#090a12"
        stroke="#07070f"
        strokeWidth={3}
      />
      <path fill="#786974" d="M-30 87 L-26 100 -27 865 -29 1013Z" />
      <path fill="#4c4653" d="M1024 107 L1028 109 1028 689 1025 857Z" />
    </svg>
  );
}

// A foreshortened thumb rests across the lower corner. The short open lines at
// the nail bed and the joint should read as ink rather than a glossy outline.
export function Thumb({ flex, hand = 'neutral' }: { flex: number; hand?: string }) {
  const { light, shadow } = colors(hand);
  return (
    <svg width={1000} height={2100} style={{ position: 'absolute', overflow: 'visible' }}>
      <g
        transform={
          hand === 'male'
            ? 'translate(-105 75) scale(1.12 .94)'
            : hand === 'female'
              ? 'translate(160 -80) scale(.84 1.05)'
              : undefined
        }
      >
        <g transform={`rotate(${flex} 1115 1680)`}>
          <path
            fill="#350f21"
            opacity=".34"
            d="M884 1361 Q836 1415 870 1550
        Q893 1645 1004 1850 L1032 1832 995 1443Z"
          />
          <path
            fill={light}
            stroke={ink}
            strokeWidth={2.9}
            strokeLinejoin="round"
            d="M875 1376 Q875 1361 885 1350 C901 1329 944 1305 968 1309
           Q983 1311 991 1330 C1008 1367 1026 1408 1056 1466
           Q1072 1501 1092 1558 C1106 1594 1122 1614 1151 1642
           Q1173 1662 1180 1703 L1230 2110 1034 2040
           C1009 1800 961 1714 925 1651
           Q894 1598 873 1521 C857 1469 856 1415 875 1376Z"
          />
          <path
            fill={hand === 'female' ? '#d3a49e' : hand === 'male' ? '#ad978d' : '#b9a39a'}
            d="M877 1375 Q877 1362 886 1351 C902 1330 944 1307 967 1311
        Q980 1312 988 1332 C1003 1369 1014 1411 1019 1450
        Q983 1467 956 1504 L934 1497 C910 1487 878 1408 877 1375Z"
          />
          <path
            fill={shadow}
            d="M875 1518 Q909 1622 1008 1732 L1067 1877 1028 1883
        Q1008 1793 928 1650 Q895 1590 875 1518Z"
          />
          <path
            fill={ink}
            d="M875 1370 C877 1410 902 1466 930 1492
        Q939 1498 958 1505 Q949 1505 928 1495
        C901 1472 875 1413 874 1376Z
        M994 1345 Q1015 1402 1019 1454 Q1025 1435 994 1345Z
        M1053 1697 Q1090 1665 1123 1657 Q1103 1667 1053 1697Z
        M1065 1702 Q1089 1678 1110 1674 Q1095 1681 1065 1702Z"
          />
        </g>
      </g>
    </svg>
  );
}
