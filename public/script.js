const productsContainer = document.getElementById('products')
const pagination = document.getElementById('pagination')


async function fetchData(page = 1) {
    const token = localStorage.getItem('token')
    try {
        const response = await fetch(`/api/products?page=${page}&limit=10`,{
            headers: {
                "Authorization" : `Bearer ${token}`
            }
        })
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        return data

    }
    catch (error) {
        logout()
    }
}

function renderProduct(product){

    const article = document.createElement('article')
    article.setAttribute('class', `product `)
    productsContainer.appendChild(article)

    const image = document.createElement('div')
    image.setAttribute('class', 'product-image')
    article.appendChild(image)

        if(product.is_featured == 1){
            article.setAttribute('class', `product featured`)

            const tag_f = document.createElement('span')
            tag_f.setAttribute('class' , 'tag')
            tag_f.innerText = 'Featured'
            image.appendChild(tag_f)
        }
        if(product.sale_price != null){

            const tag_sale = document.createElement('span')
            tag_sale.setAttribute('class' , 'tag tag-sale')
            const discount = Math.round((1 - product.sale_price / product.price) * 100)
            tag_sale.innerText = `-${discount}%`
            image.appendChild(tag_sale)
        }

    const product_body = document.createElement('div')
    product_body.setAttribute('class', 'product-body')
    article.appendChild(product_body)

        const product_title = document.createElement('h2')
        product_title.setAttribute('class', 'product-title')
        product_title.innerText = product.name
        product_body.appendChild(product_title)

        const product_desc = document.createElement('p')
        product_desc.setAttribute('class' , 'product-desc')
        product_desc.innerText = product.description
        product_body.appendChild(product_desc)

        const product_meta = document.createElement('p')
        product_meta.setAttribute('class' , 'product-meta')
        product_meta.innerText = `★ ${product.rating_average} (${product.rating_count}) · In stock: ${product.stock_quantity}`
        product_body.appendChild(product_meta)

        const product_footer = document.createElement('div')
        product_footer.setAttribute('class' , 'product-footer')
        product_body.appendChild(product_footer)
        
        if(product.sale_price != null) {
            const price = document.createElement('p')
            price.setAttribute('class' , 'price')
            product_footer.appendChild(price)

                const old_price = document.createElement('span')
                old_price.setAttribute('class' , 'old-price')
                old_price.innerText = `$${product.price}`
                price.appendChild(old_price)

                const sale = document.createElement('span')
                sale.setAttribute('class' , 'sale')
                sale.innerText = `$${product.sale_price}`
                price.appendChild(sale)
        }
        else {
            const price = document.createElement('p')
            price.setAttribute('class' , 'price')
            price.innerText = `$${product.price}`
            product_footer.appendChild(price)
        }


            const btn = document.createElement('button')
            btn.setAttribute('class' , 'btn btn-primary btn-sm')
            btn.innerText = 'Add to cart'
            product_footer.appendChild(btn)

}

async function init(page=1){
    //cleaning
    productsContainer.replaceChildren()
    pagination.replaceChildren()

    const result = await fetchData(page)
    if(!result){
        return
    }

    result.data.forEach(product => renderProduct(product))

    
    const prevBtn = document.createElement('button')
    prevBtn.setAttribute('type' , 'button')
    prevBtn.setAttribute('class' , 'btn')
    prevBtn.disabled = !result.pagination.hasPrev
    prevBtn.innerText = 'Prev'
    pagination.appendChild(prevBtn)  


    const page_info = document.createElement('span')
    page_info.setAttribute('class' , 'page-info')
    page_info.innerText = `Page ${result.pagination.page} of ${result.pagination.totalPages}`
    pagination.appendChild(page_info)

    const nextBtn = document.createElement('button')
    nextBtn.setAttribute('type' , 'button')
    nextBtn.setAttribute('class' , 'btn')
    nextBtn.disabled = !result.pagination.hasNext
    nextBtn.innerText = 'Next'
    pagination.appendChild(nextBtn)



    prevBtn.addEventListener('click', () => {
        init(page-1)
    })

    nextBtn.addEventListener('click', () => {
        init(page+1)
    })

}

//fetchData().then(result => renderProduct(result.data[0]))
//init(1)

//for login

const loginForm = document.getElementById('login-form')
const loginContainer = document.getElementById('login-container')
const catalog = document.getElementById('catalog')
const loginError = document.getElementById('login-error')
const logoutButton = document.getElementById('logout')
const username = document.getElementById('username')

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault()

    const login = document.getElementById('login').value
    const password = document.getElementById('password').value

    const response = await fetch('/auth', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ login, password })
    })

    if (!response.ok) {
        loginError.textContent = await response.text()
       return
    }

    const { token } = await response.json()

    localStorage.setItem('token', token)

    loginError.textContent = ''
    loginForm.reset()

    showCatalog(token)
})

function showCatalog(token) {
    setUsername(token)

    loginContainer.hidden = true
    catalog.hidden = false

    init(1)
}

function setUsername(token) {
    const payload = token.split('.')[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const data = JSON.parse(decoded)
    
    username.textContent = data.login
}


function logout() {
    localStorage.removeItem('token')

    catalog.hidden = true
    loginContainer.hidden = false

    username.textContent = ''
}

logoutButton.addEventListener('click', logout)

const token = localStorage.getItem('token')

if (token) {
    showCatalog(token)
} else {
    logout()
}