/* eslint-disable jsx-a11y/accessible-emoji */
import React, { useState } from 'react';
import './App.scss';
import cn from 'classnames';

import usersFromServer from './api/users';
import categoriesFromServer from './api/categories';
import productsFromServer from './api/products';

const productsUprepared = productsFromServer.map(product => {
  const category = categoriesFromServer.find(
    ({ id }) => id === product.categoryId,
  );
  const user = usersFromServer.find(({ id }) => id === category.ownerId);

  return { ...product, user, category };
});

function prepareProducts(products, search, filterUserId, filterCategoryIds) {
  let productsPrepared = [...products];

  if (search) {
    const searchFormatted = search.toLowerCase().trim();

    productsPrepared = productsPrepared.filter(product => {
      const nameFormatted = product.name.toLowerCase();

      return nameFormatted.includes(searchFormatted);
    });
  }

  if (filterUserId && filterUserId > -1) {
    productsPrepared = productsPrepared.filter(product => {
      return product.user.id === filterUserId;
    });
  }

  if (filterCategoryIds && filterCategoryIds.length > 0) {
    productsPrepared = productsPrepared.filter(product => {
      return filterCategoryIds.includes(product.category.id);
    });
  }

  return productsPrepared;
}

export const App = () => {
  const [filterUserId, setFilterUserId] = useState(-1);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategoryIds, setFilterCategoryIds] = useState([]);

  function updateCategoriesFilter(categoryId) {
    if (!categoryId) {
      setFilterCategoryIds([]);

      return;
    }

    const categories = [...filterCategoryIds];

    if (categories.includes(categoryId)) {
      const index = categories.indexOf(categoryId);

      categories.splice(index, 1);
    } else {
      categories.push(categoryId);
    }

    setFilterCategoryIds(categories);
  }

  const productsPrepared = prepareProducts(
    productsUprepared,
    searchQuery,
    filterUserId,
    filterCategoryIds,
  );

  return (
    <div className="section">
      <div className="container">
        <h1 className="title">Product Categories</h1>

        <div className="block">
          <nav className="panel">
            <p className="panel-heading">Filters</p>

            <p className="panel-tabs has-text-weight-bold">
              <a
                data-cy="FilterAllUsers"
                href="#/"
                className={cn({ 'is-active': filterUserId === -1 })}
                onClick={() => setFilterUserId(-1)}
              >
                All
              </a>

              {usersFromServer.map(({ id, name }) => (
                <a
                  key={id}
                  data-cy="FilterUser"
                  href="#/"
                  className={cn({ 'is-active': filterUserId === id })}
                  onClick={() => setFilterUserId(id)}
                >
                  {name}
                </a>
              ))}
            </p>

            <div className="panel-block">
              <p className="control has-icons-left has-icons-right">
                <input
                  data-cy="SearchField"
                  type="text"
                  className="input"
                  placeholder="Search"
                  value={searchQuery}
                  onChange={event => setSearchQuery(event.target.value)}
                />

                <span className="icon is-left">
                  <i className="fas fa-search" aria-hidden="true" />
                </span>

                {searchQuery && (
                  <span className="icon is-right">
                    <button
                      data-cy="ClearButton"
                      type="button"
                      className="delete"
                      onClick={() => setSearchQuery('')}
                    />
                  </span>
                )}
              </p>
            </div>

            <div className="panel-block is-flex-wrap-wrap">
              <a
                href="#/"
                data-cy="AllCategories"
                className={cn('button is-success mr-6', {
                  'is-outlined': filterCategoryIds.length > 0,
                })}
                onClick={() => updateCategoriesFilter()}
              >
                All
              </a>

              {categoriesFromServer.map(({ id, title }) => (
                <a
                  key={id}
                  data-cy="Category"
                  href="#/"
                  className={cn('button mr-2 my-1', {
                    'is-info': filterCategoryIds.includes(id),
                  })}
                  onClick={() => updateCategoriesFilter(id)}
                >
                  {title}
                </a>
              ))}
            </div>

            <div className="panel-block">
              <a
                data-cy="ResetAllButton"
                href="#/"
                className="button is-link is-outlined is-fullwidth"
              >
                Reset all filters
              </a>
            </div>
          </nav>
        </div>

        <div className="box table-container">
          <p data-cy="NoMatchingMessage">
            No products matching selected criteria
          </p>

          <table
            data-cy="ProductTable"
            className="table is-striped is-narrow is-fullwidth"
          >
            <thead>
              <tr>
                <th>
                  <span className="is-flex is-flex-wrap-nowrap">
                    ID
                    <a href="#/">
                      <span className="icon">
                        <i data-cy="SortIcon" className="fas fa-sort" />
                      </span>
                    </a>
                  </span>
                </th>

                <th>
                  <span className="is-flex is-flex-wrap-nowrap">
                    Product
                    <a href="#/">
                      <span className="icon">
                        <i data-cy="SortIcon" className="fas fa-sort-down" />
                      </span>
                    </a>
                  </span>
                </th>

                <th>
                  <span className="is-flex is-flex-wrap-nowrap">
                    Category
                    <a href="#/">
                      <span className="icon">
                        <i data-cy="SortIcon" className="fas fa-sort-up" />
                      </span>
                    </a>
                  </span>
                </th>

                <th>
                  <span className="is-flex is-flex-wrap-nowrap">
                    User
                    <a href="#/">
                      <span className="icon">
                        <i data-cy="SortIcon" className="fas fa-sort" />
                      </span>
                    </a>
                  </span>
                </th>
              </tr>
            </thead>

            <tbody>
              {productsPrepared.map(({ id, name, category, user }) => {
                return (
                  <tr data-cy="Product" key={id}>
                    <td className="has-text-weight-bold" data-cy="ProductId">
                      {id}
                    </td>
                    <td data-cy="ProductName">{name}</td>
                    <td data-cy="ProductCategory">{`${category.icon} - ${category.title}`}</td>
                    <td
                      data-cy="ProductUser"
                      className="has-text-link"
                      style={{ color: user.sex === 'f' ? 'red' : 'blue' }}
                    >
                      {user.name}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
