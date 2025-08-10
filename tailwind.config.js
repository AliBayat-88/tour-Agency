/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode : "class",
  content: ["index.html","tourDetails.html","login.html","register.html","./panelAdmin/index.html","./panelUser/orders.html","allTours.html","searchGlobal.html","about.html",,"./panelUser/comment.html", "./src/**/*.{html,js}"],
  theme: {
    extend: {
      prip : {
        "100" : "#4E30FF",
        "200" : "#4E30FF",
        "300" : "#4E30FF",
        "400" : "#4E30FF"
      },
      colors: {
        'primary': '#5264FF',
        'sidebar-dark': '#17203f',
        'sidebar-active': '#353c50',
        'sidebar-active-border': '#4869ff',
        'light-blue-bg': '#eef5fd',
        'gray-icon': '#a3abb1',
        'dark-text': '#313131',
        'table-header-bg': '#f2f7fd',
        'signup-blue': '#1943da',
        'red-error': '#fc1717',
        'button-blue': '#2774f5',
      },
      fontFamily: {
        "hira": "hira",
        "hiraRegular": "hira regular",
        "hiraBold": "hira bold",
        "lemonodRegular" : "lemonod regular",
        "iranBlack" : "iran black",
        "iranSemi" : "iran semi",
        "iranBold" : "iran bold",
      },
       container : {
        center: true,
        padding : {
          DEFAULT : "1rem" ,
          lg:"0.625rem",
        }
      },
      screens: {
        'xs': '480px',

        'sm': '640px',

        'md': '768px',

        'lg': '1024px',

        'xl': '1280px',
      },
    },
    backgroundImage: {
      "why-travel-background" : "url(/src/images/image/whySectionBackground.png)",
      "back-consept-background" : "url(/src/images/image/Rectangle 211.png)"
    }
  },
  plugins: [
    function ({ addVariant }) {
      addVariant('child', '& > *');
      addVariant('child-hover', '& > *:hover');
    }
  ],
}

